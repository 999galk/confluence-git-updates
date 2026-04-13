// lib/adminPages/adminSaveHandlers.ts
import { SESClient, CreateTemplateCommand, UpdateTemplateCommand, ListTemplatesCommand } from '@aws-sdk/client-ses';
import { db } from '@/lib/db/db';
import { saveToDb, updateInDb } from '@/lib/reports/reportDbOps';

export async function saveReport(app: string, payload: any) {
  console.log('[LIB][AdminPages][saveReport] payload:', payload);

  switch (app) {
    case 'email-templates':
      return await saveEmailTemplate(payload);
    case 'kantata-missions':
      return await saveKantataMissions(payload);
    case 'kantata-missions-categories':
      return 'missions' in payload ? await saveKantataMissionsCategory(payload) : await saveKantataMissionsCategories(payload);
    default:
      throw new Error(`Unsupported app: ${app}`);
  }
}

async function saveEmailTemplate(payload: any) {
  console.log('[LIB][AdminPages][saveEmailTemplate] payload:', payload);
  
  const ses = new SESClient({ region: payload.region });

  const templateName = payload.templateName;
  const subject = payload.emailSubject;
  const htmlBody = (payload.htmlBody || '').replace(/\s+|\r\n|\n|\r/gm, ' ');

  const templateParams = {
    Template: {
      TemplateName: templateName,
      SubjectPart: subject,
      HtmlPart: htmlBody,
    },
  };

  try {
    // Check if the template already exists
    const existingTemplates = await ses.send(new ListTemplatesCommand({ MaxItems: 100 }));
    const exists = existingTemplates.TemplatesMetadata?.some(t => t.Name === templateName);
    let response;

    if (exists) {
      console.log(`[LIB][AdminPages][saveEmailTemplate] Updating existing template: ${templateName}`);
      const updateCommand = new UpdateTemplateCommand(templateParams);
      response = await ses.send(updateCommand);
    } else {
      console.log(`[LIB][AdminPages][saveEmailTemplate] Creating new template: ${templateName}`);
      const createCommand = new CreateTemplateCommand(templateParams);
      response = await ses.send(createCommand);
    }
    return { success: true, msg: response };
  } catch (err: any) {
    console.error('[LIB][AdminPages][saveEmailTemplate] Error:', err);
    return { success: false, msg: err.message || err.code };
  }
}

async function saveKantataMissions(payload: any) {
  console.log('[LIB][AdminPages][saveKantataMissions] payload:', payload);

  const isNew = !payload.id || payload.id === '';
  const categoryId = parseInt(payload.product, 10);
  const category = await db.kantata_product_categories.findUnique({
    where: { id: categoryId }
  });
  const categoryName = category?.product || ''; // this is the string you need

  try {
    // Get current max missionOrderInCategory for this category
    const existingMissions = await db.kantata_product_missions.findMany({
      where: { categoryId },
    });

    const maxOrder = existingMissions.reduce(
      (max, curr) => Math.max(max, curr.missionOrderInCategory || 0),
      0
    );

    const data: Record<string, any> = {
      categoryId,
      mission: payload.mission,
      missionOrderInCategory: payload.missionOrderInCategory || maxOrder + 1,
      updatedAt: new Date(),
      product: categoryName, // <- this sets the human-readable name in DB
    };

    if (isNew) {
      data['createdAt'] = new Date();

      const saved = await saveToDb('kantata_product_missions', data);
      return saved
        ? { success: true, data: saved }
        : { success: false, msg: 'Failed to save mission' };
    } else {
      const updated = await updateInDb(
        'kantata_product_missions',
        { id: parseInt(payload.id, 10) },
        data
      );
      return updated
        ? { success: true, data: updated }
        : { success: false, msg: 'Failed to update mission' };
    }
  } catch (err: any) {
    console.error('[LIB][AdminPages][saveKantataMissions] Error:', err);
    return { success: false, msg: err.message || 'Unknown error' };
  }
}
async function saveKantataMissionsCategory(payload: any) {
  console.log('[LIB][AdminPages][saveKantataMissionsCategory] payload:', payload);

  const isNew = !payload.id || payload.id === '';

  try {
    // Get current max categoryOrder for this category
    const existingMissionsCategories = await db.kantata_product_categories.findMany();

    const maxOrder = existingMissionsCategories.reduce(
      (max, curr) => Math.max(max, curr.categoryOrder || 0),
      0
    );

    const data: Record<string, any> = {
      product: payload.product,
      categoryOrder: payload.categoryOrder || maxOrder + 1,
      updatedAt: new Date(),
    };

    if (isNew) {
      data['createdAt'] = new Date();

      const saved = await saveToDb('kantata_product_categories', data);
      return saved
        ? { success: true, data: saved }
        : { success: false, msg: 'Failed to save mission category' };
    } else {
      const updated = await updateInDb(
        'kantata_product_categories',
        { id: parseInt(payload.id, 10) },
        data
      );

      // ✅ Convert stringified missions into array
      let missions: any[] = [];
      try {
        missions = typeof payload.missions === 'string' ? JSON.parse(payload.missions) : [];
      } catch (parseErr) {
        console.error('[LIB][AdminPages][saveKantataMissionsCategory] Failed to parse missions JSON:', parseErr);
      }

      // ✅ Save each mission
      for (const mission of missions) {
        try {
          await saveKantataMissions({
            ...mission,
            product: payload.id, // categoryId should come in as "product"
          });
        } catch (missionErr) {
          console.error('[LIB][AdminPages][saveKantataMissionsCategory] Failed to save mission:', mission, missionErr);
        }
      }

      return updated
        ? { success: true, data: updated }
        : { success: false, msg: 'Failed to update mission category' };
    }
  } catch (err: any) {
    console.error('[LIB][AdminPages][saveKantataMissionsCategory] Error:', err);
    return { success: false, msg: err.message || 'Unknown error' };
  }
}
async function saveKantataMissionsCategories(payload: any) {
  console.log('[LIB][AdminPages][saveKantataMissionsCategories] payload:', payload);

  try {
    let updated;

    // ✅ Convert stringified categories into array
    let categories: any[] = [];
    try {
      categories = typeof payload.items === 'string' ? JSON.parse(payload.items) : [];
    } catch (parseErr) {
      console.error('[LIB][AdminPages][saveKantataMissionsCategories] Failed to parse categories JSON:', parseErr);
    }

    // ✅ Save each mission
    for (const category of categories) {
      try {
        updated = await saveKantataMissionsCategory({
          ...category,
        });
      } catch (categoryErr) {
        console.error('[LIB][AdminPages][saveKantataMissionsCategories] Failed to save category:', category, categoryErr);
      }
    }

    return updated
      ? { success: true, data: updated }
      : { success: false, msg: 'Failed to update category' };

  } catch (err: any) {
    console.error('[LIB][AdminPages][saveKantataMissionsCategories] Error:', err);
    return { success: false, msg: err.message || 'Unknown error' };
  }
}

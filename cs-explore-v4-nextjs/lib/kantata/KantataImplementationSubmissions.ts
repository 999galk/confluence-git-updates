// lib/kantata/KantataImplementationSubmissions.ts
import type { Template } from '@/types/kantata';

const productTypeList: Record<string, { id: number }> = {
  'CS Digital': { id: 4545454 },
  'Apps': { id: 4545455 },
  'Merchandising': { id: 4545456 },
  'Find & Fix Standard': { id: 4545457 },
  'Find & Fix Premium': { id: 4547742 },
  'Find & Fix - Speed Testing & Monitoring': { id: 4853604 },
  'Find & Fix - Web': { id: 4862204 },
  'Find & Fix - Standalone': { id: 4896792 },
  'Apps - Android': { id: 4547743 },
  'Apps - iOS': { id: 4547744 },
  'Apps - React Native': { id: 4547745 },
  'Apps - Flutter': { id: 4547746 },
  'Apps - Cordova': { id: 4547747 },
  'Apps - Capacitor': { id: 4547748 },
  'Find & Fix Apps - iOS': { id: 4927369 },
  'Find & Fix Apps - Android': { id: 4927370 },
  'Maintenance Request': { id: 4554919 },
  'Opti Zone-Based Heatmaps': { id: 4896799 },
};

export async function processKantataImplementationSubmissions(submissions: Template[], TOKEN: string) {
  for (const item of submissions) {
    try {
      const workspaceEndpoint = `https://api.mavenlink.com/api/v1/workspaces/${item.projectId}/apply_template?parents_only=true`;
      const workspaceParams = JSON.stringify({
        workspace: {
          project_tracker_template_id: item.templateID,
          project_template_weekends_as_workdays: false,
          project_template_start_date: item.startDate,
          project_template_create_unnamed_resources: false,
          project_template_distribute_hours: true,
          project_template_assignment_mappings: [
            {
              user_id: item.submitterID,
              resource_id: item.resourceID ?? '',
            },
          ],
        },
      });

      const workspaceRes = await fetch(workspaceEndpoint, {
        method: 'PUT',
        headers: {
          Authorization: TOKEN,
          'Content-Type': 'application/json',
        },
        body: workspaceParams,
      });

      const workspaceData = await workspaceRes.json();
      const storyID = workspaceData.results?.[0]?.id;
      if (!storyID) throw new Error('No story ID returned');

      console.log(`[LIB][KANTATA] Applied template for ${item.name}, got storyID ${storyID}`);

      // Rename Story
      await fetch(`https://api.mavenlink.com/api/v1/stories/${storyID}`, {
        method: 'PUT',
        headers: {
          Authorization: TOKEN,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          story: {
            title: `${item.name} - ${item.title}`,
          },
        }),
      });

      // Update Implementation Product Type
      const productTypeId = productTypeList[item.title]?.id;
      if (!productTypeId) {
        console.warn(`[KANTATA] No product type ID for title: ${item.title}`);
        continue;
      }

      await fetch('https://api.mavenlink.com/api/v1/custom_field_values', {
        method: 'POST',
        headers: {
          Authorization: TOKEN,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          custom_field_value: {
            subject_type: 'story',
            subject_id: +storyID,
            custom_field_id: 904631,
            value: productTypeId,
          },
        }),
      });

      console.log(`[LIB][KANTATA] Set product type ${productTypeId} for story ${storyID}`);
    } catch (err: any) {
      console.error(`[LIB][KANTATA ERROR] Failed processing item ${item.name}`, err.message);
    }
  }
}
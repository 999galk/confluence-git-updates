// lib/kantata/populateSubmissions.ts
import { Template } from '@/types/kantata';

export async function populateSubmissions(
  submissions: Template[],
  token: string
): Promise<Template[]> {
  const populated: Template[] = [];

  for (const item of submissions) {
    const res = await fetch(`https://api.mavenlink.com/api/v1/project_templates/${item.templateID}?include=project_template_assignments`, {
      headers: { Authorization: token }
    });
    const data = await res.json();

    const resourceID = data.project_templates[item.templateID].project_template_assignment_ids?.[0] || '';
    const fullTitle = data.project_templates[item.templateID].title || '';
    const title = fullTitle.split('_')[1]?.trim() || fullTitle;

    populated.push({
      ...item,
      resourceID,
      title,
      status: 'populated'
    });
  }

  return populated;
}

// lib/mockSessionData.ts

import employeeSessionData from './employeeSessionData.json';
import customerSessionData from './customerSessionData.json';

// Convert source data to mock session data format
function toMockSessionData(src: any, accessToken = 'abc') {
  const u = src.user || {};

  const user = {
    id: u.id || 0,
    email: u.email || '',
    jobTitle: u.jobTitle || '',
    position: u.position || '',
    firstname: u.firstname || '',
    lastname: u.lastname || '',
    username: u.username || '',
    roles: Array.isArray(u.roles) ? u.roles : [],
    accessCustomers: Array.isArray(u.accessCustomers) ? u.accessCustomers : [],
    gdprVersion: u.gdprVersion || null,
    locale: u.locale || null,
    timezoneId: u.timezoneId || null,
    type: u.type || null,
    consoleAdmin: Boolean(u.consoleAdmin),
  };

  const projects = Array.isArray(src.projects) ? src.projects.map(p => ({ ...p })) : [];
  const accounts = Array.isArray(src.accounts) ? [...src.accounts] : [];

  return { accessToken, user, projects, accounts };
}

// Generate the mock session data from the JSON file
const mockSessionData = toMockSessionData(employeeSessionData, 'abc');

// Export the getter function
export default function getMockSession() {
  return mockSessionData;
}
// import { FormFields } from "./interface";

export const getWebModuleRoute = (route: string) => {
  return route?.split('/')?.[1];
};

export const getNameByType = (type: string): string => {
  const roles: Record<string, string> = {
    admin: 'Admin',
    'e-commissioner': 'Election Commissioner',
    'e-officer': 'Election Officer',
    'e-candidate': 'Election Candidate',
    'e-agent': 'Election Agent'
  };

  return roles[type] || 'Guest';
};

//Helper function to clean storage for auth user detail in localstorage
export const cleanStorage = () => {
  // const storageKey = ["admin_token", "e-comm" "user"]

  // storageKey.forEach((key) => {
  //     localStorage.removeItem(key)
  // })
  localStorage.clear();
};

export function buildUrlParams(params: Record<string, string | number | undefined | null>): string {
  const query = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&');

  return query ? `?${query}` : '';
}

export function formatDateToDMY(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Month is 0-based
  const day = String(date.getDate()).padStart(2, '0');

  return `${day}-${month}-${year}`;
}

export function formatTimeToHMS(date: Date): string {
  const hours24 = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12; // Convert 0 to 12 for midnight
  return `${String(hours12).padStart(2, '0')}:${minutes} ${period}`;
}

// export function isValidFields(fields: FormFields): boolean {
//     const requiredFields: (keyof FormFields)[] = [
//         "mode",
//         "mode_perc",
//         "target",
//         "target_type",
//         "broker_percent",
//         "m_multiplier",
//         "init_balance",
//     ];

//     for (const key of requiredFields) {
//         if (
//             fields[key] === undefined ||
//             fields[key] === null ||
//             fields[key] === "" // in case of empty string
//         ) {
//             console.warn(`Missing or invalid field: ${key}`);
//             return false;
//         }
//     }

//     return true;
// }

export function formatToTwoDecimalPlaces(num: number): string {
  return num.toFixed(2);
}

export function getTextSlice(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.slice(0, maxLength) + '...';
}

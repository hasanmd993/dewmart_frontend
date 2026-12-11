export type Outlet = {
  id: string;
  name: string;
  area: string;
  address: string;
  city: string;
  phone: string;
  hours: string;
};

export const outlets: Outlet[] = [];

export function directionsUrl(outlet: Outlet) {
  const q = encodeURIComponent(`${outlet.name}, ${outlet.address}, ${outlet.city}`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export const shuttleZoneFactsEnabled = () => process.env.COMMISSIONS_SHUTTLE_ZONE_FACTS_ENABLED === 'true';

export const SHUTTLE_BOOKING_ZONE_JOIN = `LEFT JOIN shuttle_service_area_zone z
  ON z.zone_id = sb.destination_zone_id AND z.route_version_id = rv.route_version_id`;

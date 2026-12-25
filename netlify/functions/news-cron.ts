// Legacy scheduled news collection is intentionally disabled.
export default async function handler(): Promise<Response> {
  return Response.json({ok:true,skipped:true,reason:'NEWS_CRON_RETIRED'});
}

/**
 * Full e2e against a live Postgres is optional here (Prisma connects on bootstrap).
 * Manual checks: see ./MANUAL_QA.md and Swagger at /api/docs after `npm run start:dev`.
 */
describe.skip('e2e (requires DATABASE_URL + migrations)', () => {
  it('placeholder', () => {
    expect(true).toBe(true);
  });
});

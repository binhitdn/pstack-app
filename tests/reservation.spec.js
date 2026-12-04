const { test, expect } = require("@playwright/test");

async function clearReservations(page) {
  await page.goto("/index.html");
  await page.evaluate(() => {
    localStorage.removeItem("pstack.equipment.reservations.v1");
  });
  await page.reload();
  await expect(page.getByText("Chưa có đặt trước nào")).toBeVisible();
}

test.describe("đặt trước — điều kiện hoàn thành", () => {
  test.beforeEach(async ({ page }) => {
    await clearReservations(page);
  });

  test("1. xem thiết bị trống và đặt trước được", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "Máy tính xách tay" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Máy chiếu" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Máy ảnh" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Micro hội nghị" })).toBeVisible();
    await expect(page.locator("#availability-summary")).toContainText("19/19");

    await page.getByLabel("Tên nhân viên").fill("Nguyễn Văn A");
    await page.getByRole("button", { name: "Đặt trước" }).first().click();

    await expect(page.locator("#form-msg")).toContainText("Đã đặt trước");
    await expect(page.locator("#reservation-count")).toHaveText("1 đặt trước");
    await expect(page.getByRole("button", { name: "Không khả dụng" }).first()).toBeDisabled();

    const stored = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("pstack.equipment.reservations.v1") || "[]")
    );
    expect(stored).toHaveLength(1);
    expect(stored[0].equipmentId).toBe("notebook-01");
    expect(stored[0].name).toBe("Nguyễn Văn A");
  });

  test("2. đặt trước bắt buộc tên · ngày mượn · ngày trả", async ({ page }) => {
    const missingName = await page.evaluate(() =>
      ReservationService.create({
        equipmentId: "notebook-01",
        name: "   ",
        borrowDate: "2026-12-04",
        returnDate: "2026-12-04",
      })
    );
    expect(missingName.ok).toBe(false);

    const missingDates = await page.evaluate(() =>
      ReservationService.create({
        equipmentId: "notebook-01",
        name: "Có tên",
        borrowDate: "",
        returnDate: "",
      })
    );
    expect(missingDates.ok).toBe(false);

    const ok = await page.evaluate(() =>
      ReservationService.create({
        equipmentId: "notebook-01",
        name: "Có tên",
        borrowDate: "2026-12-04",
        returnDate: "2026-12-05",
      })
    );
    expect(ok.ok).toBe(true);
    expect(ok.reservation.name).toBe("Có tên");
    expect(ok.reservation.borrowDate).toBe("2026-12-04");
    expect(ok.reservation.returnDate).toBe("2026-12-05");
  });

  test("3. cùng thiết bị không đặt trùng khoảng ngày", async ({ page }) => {
    const first = await page.evaluate(() =>
      ReservationService.create({
        equipmentId: "notebook-01",
        name: "Người A",
        borrowDate: "2026-12-04",
        returnDate: "2026-12-04",
      })
    );
    expect(first.ok).toBe(true);

    const overlap = await page.evaluate(() =>
      ReservationService.create({
        equipmentId: "notebook-01",
        name: "Người B",
        borrowDate: "2026-12-04",
        returnDate: "2026-12-04",
      })
    );
    expect(overlap.ok).toBe(false);

    const otherUnit = await page.evaluate(() =>
      ReservationService.create({
        equipmentId: "notebook-02",
        name: "Người B",
        borrowDate: "2026-12-04",
        returnDate: "2026-12-04",
      })
    );
    expect(otherUnit.ok).toBe(true);

    const later = await page.evaluate(() =>
      ReservationService.create({
        equipmentId: "notebook-01",
        name: "Người C",
        borrowDate: "2026-12-10",
        returnDate: "2026-12-12",
      })
    );
    expect(later.ok).toBe(true);
  });
});

test.describe("nhận xét A — tên vô hình", () => {
  test.beforeEach(async ({ page }) => {
    await clearReservations(page);
  });

  test("tên chỉ zero-width space bị từ chối", async ({ page }) => {
    const result = await page.evaluate(() =>
      ReservationService.create({
        equipmentId: "notebook-01",
        name: "\u200B\u200B",
        borrowDate: "2026-12-04",
        returnDate: "2026-12-04",
      })
    );

    expect(result.ok).toBe(false);

    const stored = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("pstack.equipment.reservations.v1") || "[]")
    );
    expect(stored).toHaveLength(0);
  });
});

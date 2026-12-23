import { expect, test } from "@jest/globals";
import {
  getAccraClock,
  getOpeningStatus,
  type Hours,
} from "../../ts/bakery-schedule";

test("Saturday closing uses Monday's opening time even when Saturday starts later", () => {
  const hours: Hours = new Map([
    [6, { opens: 480, closes: 840 }],
    [1, { opens: 420, closes: 1020 }],
  ]);
  const closing = getAccraClock(new Date("2026-12-26T14:00:00Z"));
  expect(getOpeningStatus(hours, closing)).toMatchObject({
    open: false,
    beforeTime: "Opens Monday at ",
    time: /^7:00\s*am$/i,
  });
});

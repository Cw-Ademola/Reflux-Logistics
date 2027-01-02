import { Types } from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { assignDrivers } from "../src/modules/delivery/assign.js";
import { Delivery } from "../src/modules/delivery/delivery.model.js";
import { feesFrom } from "../src/modules/delivery/fees.js";
import { createDrafts } from "../src/modules/invoices/generate.js";
import { CompanyAccount, Invoice } from "../src/modules/invoices/invoice.model.js";
import { Order } from "../src/modules/orders/order.model.js";
import { PricingSettings, TownRoute } from "../src/modules/pricing/pricing.model.js";
import { as, makeUser, startDatabase, stopDatabase } from "./helpers.js";

beforeAll(startDatabase);
afterAll(stopDatabase);

const makeOrder = (customerId: Types.ObjectId, restaurantId: Types.ObjectId) => Order.create({
  customerId, restaurantId, requestId: new Types.ObjectId().toString(), restaurantName: "Test Kitchen",
  items: [{ name: "Rice", priceKobo: 800000, quantity: 1 }], totalKobo: 800000, deliveryFeeKobo: 150000,
  commissionBps: 1000, customerName: "Customer", phone: "08000000000", address: "1 Test Road",
  landmark: "Market", town: "Osogbo", status: "awaiting_acceptance",
});

const makeJob = (extra: object = {}) => Delivery.create({
  orderId: new Types.ObjectId(), kind: "parcel", town: "Osogbo", feeKobo: 150000,
  commissionBps: 1000, code: "1234", ...extra,
});

describe("sign up", () => {
  it("refuses anyone trying to register as an admin", async () => {
    const res = await request(app).post("/api/v1/auth/register").send({
      fullName: "Sneaky", email: "sneaky@test.local", phone: "08012345678",
      password: "Password123", accountType: "super_admin",
    });
    expect(res.status).toBe(400);
  });
});

describe("delivery prices", () => {
  it("uses ₦700 in town and the route price between towns", async () => {
    await PricingSettings.create({ key: "delivery", towns: ["Osogbo", "Ede"] });
    await TownRoute.create({ from: "Osogbo", to: "Ede", priceKobo: 200000 });

    expect(await feesFrom("Osogbo")).toEqual({ Osogbo: 70000, Ede: 200000 });
    // The return journey has no price until admin adds it.
    expect(await feesFrom("Ede")).toEqual({ Ede: 70000 });
  });
});

describe("privacy", () => {
  it("stops one restaurant seeing or changing another's orders", async () => {
    const customer = await makeUser("customer");
    const mine = await makeUser("restaurant_owner");
    const other = await makeUser("restaurant_owner");
    const order = await makeOrder(customer._id, mine._id);
    const intruder = await as(other);

    expect((await intruder.get("/api/v1/orders")).body.orders).toHaveLength(0);
    const res = await intruder.post(`/api/v1/orders/${order.id}/action`).send({ action: "accept" });
    expect(res.status).toBe(409);
    expect((await Order.findById(order.id))!.status).toBe("awaiting_acceptance");
  });

  it("hides bank details until the restaurant accepts", async () => {
    const customer = await makeUser("customer");
    const order = await makeOrder(customer._id, (await makeUser("restaurant_owner"))._id);
    const res = await (await as(customer)).get(`/api/v1/orders/${order.id}/payment`);
    expect(res.status).toBe(404);
  });
});

describe("driver jobs", () => {
  it("offers a job to only one of two drivers", async () => {
    await Delivery.deleteMany({});
    await makeUser("driver", { town: "Osogbo", online: true });
    await makeUser("driver", { town: "Osogbo", online: true });
    await makeJob();
    await Promise.all([assignDrivers(), assignDrivers()]);

    const jobs = await Delivery.find({ status: "offered" });
    expect(jobs).toHaveLength(1);
  });

  it("stops one driver holding two jobs", async () => {
    const driver = await makeUser("driver");
    await makeJob({ holderId: driver._id, status: "accepted" });
    await expect(makeJob({ holderId: driver._id, status: "accepted" })).rejects.toThrow(/duplicate key/);
  });

  it("does not let another driver complete the job", async () => {
    const owner = await makeUser("driver");
    const job = await makeJob({ holderId: owner._id, status: "collected" });
    const res = await (await as(await makeUser("driver")))
      .post(`/api/v1/delivery/job/${job.id}/action`).send({ action: "delivered", code: "1234" });
    expect(res.status).toBe(409);
  });
});

describe("commission", () => {
  it("bills 10% once, and records a payment once", async () => {
    await Delivery.deleteMany({});
    const restaurant = await makeUser("restaurant_owner");
    const driver = await makeUser("driver");
    const order = await makeOrder((await makeUser("customer"))._id, restaurant._id);
    await makeJob({
      orderId: order._id, kind: "food", status: "delivered", driverId: driver._id,
      completedAt: new Date("2026-03-10T10:00:00Z"),
    });

    expect(await createDrafts("2026-03")).toBe(2);
    expect(await createDrafts("2026-03")).toBe(0);
    const forDriver = (await Invoice.findOne({ partnerId: driver._id }))!;
    const forRestaurant = (await Invoice.findOne({ partnerId: restaurant._id }))!;
    expect(forDriver.commissionKobo).toBe(15000); // 10% of ₦1,500
    expect(forRestaurant.commissionKobo).toBe(80000); // 10% of ₦8,000

    await CompanyAccount.create({ bankName: "Test", accountNumber: "0000000000", accountName: "Test" });
    const admin = await as(await makeUser("admin"));
    await admin.post(`/api/v1/invoices/${forDriver.id}/issue`).expect(200);
    const payment = { amount: 50, reference: "TEST-REF-1", paidOn: "2026-04-02" };
    await admin.post(`/api/v1/invoices/${forDriver.id}/payments`).send(payment).expect(200);
    await admin.post(`/api/v1/invoices/${forDriver.id}/payments`).send(payment).expect(409);
    expect((await Invoice.findById(forDriver.id))!.paidKobo).toBe(5000);
  });
});
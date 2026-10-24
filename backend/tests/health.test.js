import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { app } from "../src/app.js";

test("root endpoint describes the API", async () => {
  const response = await request(app).get("/");
  assert.equal(response.status, 200);
  assert.equal(response.body.service, "Bonny Verify API");
});

test("unknown route returns a structured 404", async () => {
  const response = await request(app).get("/not-a-real-route");
  assert.equal(response.status, 404);
  assert.equal(response.body.error.code, "NOT_FOUND");
});

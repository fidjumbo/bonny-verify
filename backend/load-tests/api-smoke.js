import http from "k6/http";
import { check, sleep } from "k6";
import { Rate } from "k6/metrics";

const failures = new Rate("failed_requests");
export const options = {
  stages: [
    { duration: "30s", target: 10 },
    { duration: "1m", target: 25 },
    { duration: "30s", target: 0 }
  ],
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<500"]
  }
};
export default function () {
  const base = __ENV.BASE_URL || "http://localhost:5000";
  const response = http.get(`${base}/api/v1/health`);
  const ok = check(response, { "health responds 200": (r) => r.status === 200 });
  failures.add(!ok);
  sleep(1);
}

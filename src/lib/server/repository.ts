import { allReservations } from "./reservations";
import "server-only";
import { DemoReservationRepository } from "@/lib/reservations/demo-repository";
import type { ReservationRepository } from "@/lib/reservations/types";
import { currentCompany } from "./companies";
import { DEFAULT_COMPANY_ID } from "@/lib/companies/types";
const demo = new DemoReservationRepository();
export const reservationRepository: ReservationRepository = {
  async list() {
    return allReservations((await currentCompany()).id);
  },
  async readByCode(propertyId, code) {
    return (await currentCompany()).id === DEFAULT_COMPANY_ID
      ? demo.readByCode(propertyId, code)
      : null;
  },
  async verifyAndRead(propertyId, code, verification) {
    return (await currentCompany()).id === DEFAULT_COMPANY_ID
      ? demo.verifyAndRead(propertyId, code, verification)
      : null;
  },
};

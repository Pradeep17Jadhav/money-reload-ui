import type { AuthedRequest } from "@/services/finance/records";
import type { Bank, Merchant, Contact, CreateBankPayload, UpdateBankPayload, CreateMerchantPayload, UpdateMerchantPayload, CreateContactPayload, UpdateContactPayload } from "@/types/FinanceTypes";
import { createBank, updateBank, deleteBank, listBanks, getBank } from "@/services/finance/records";
import { createMerchant, updateMerchant, deleteMerchant, listMerchants, getMerchant } from "@/services/finance/records";
import { createContact, updateContact, deleteContact, listContacts, getContact } from "@/services/finance/records";

export const banksService = {
  list: (request: AuthedRequest) => listBanks(request),
  get: (request: AuthedRequest, id: string) => getBank(request, id),
  create: (request: AuthedRequest, payload: CreateBankPayload) =>
    createBank(request, payload as Record<string, unknown>),
  update: (request: AuthedRequest, id: string, payload: UpdateBankPayload) =>
    updateBank(request, id, payload as Record<string, unknown>),
  remove: (request: AuthedRequest, id: string) => deleteBank(request, id),
};

export const merchantsService = {
  list: (request: AuthedRequest) => listMerchants(request),
  get: (request: AuthedRequest, id: string) => getMerchant(request, id),
  create: (request: AuthedRequest, payload: CreateMerchantPayload) =>
    createMerchant(request, payload as Record<string, unknown>),
  update: (request: AuthedRequest, id: string, payload: UpdateMerchantPayload) =>
    updateMerchant(request, id, payload as Record<string, unknown>),
  remove: (request: AuthedRequest, id: string) => deleteMerchant(request, id),
};

export const contactsService = {
  list: (request: AuthedRequest) => listContacts(request),
  get: (request: AuthedRequest, id: string) => getContact(request, id),
  create: (request: AuthedRequest, payload: CreateContactPayload) =>
    createContact(request, payload as Record<string, unknown>),
  update: (request: AuthedRequest, id: string, payload: UpdateContactPayload) =>
    updateContact(request, id, payload as Record<string, unknown>),
  remove: (request: AuthedRequest, id: string) => deleteContact(request, id),
};

export type { Bank, Merchant, Contact };

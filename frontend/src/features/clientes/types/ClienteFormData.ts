import type { Cliente } from "../models/Cliente";
export type ClienteRequest = Omit<Cliente, "id">;
export type ClienteFormData = ClienteRequest;

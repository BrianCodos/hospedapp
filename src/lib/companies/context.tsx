"use client";
import { createContext, useContext } from "react";
import { defaultCompany } from "./types";
export const CompanyContext = createContext(defaultCompany);
export const useCompany = () => useContext(CompanyContext);

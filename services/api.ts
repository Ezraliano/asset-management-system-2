import axios from "axios";
import { Asset, AssetMovement, Maintenance, DamageReport, LossReport, User } from "../types";

const API_URL = "http://localhost:8000/api"; // ganti sesuai URL backend Laravel Anda

// ========================
// ASSET CRUD
// ========================
export const getAssets = async (filters?: { category?: string; location?: string; status?: string }): Promise<Asset[]> => {
  const res = await axios.get(`${API_URL}/assets`, { params: filters });
  return res.data.data || res.data; // sesuaikan jika response berbeda
};

export const getAssetById = async (id: string): Promise<Asset> => {
  const res = await axios.get(`${API_URL}/assets/${id}`);
  return res.data.data || res.data;
};

export const addAsset = async (assetData: Omit<Asset, "id" | "qrCodeUrl">): Promise<Asset> => {
  const res = await axios.post(`${API_URL}/assets`, assetData);
  return res.data.data || res.data;
};

export const updateAsset = async (id: string, assetData: Partial<Asset>): Promise<Asset> => {
  const res = await axios.put(`${API_URL}/assets/${id}`, assetData);
  return res.data.data || res.data;
};

export const deleteAsset = async (id: string): Promise<void> => {
  await axios.delete(`${API_URL}/assets/${id}`);
};

// ========================
// ASSET MOVEMENT
// ========================
export const getAssetHistory = async (assetId: string): Promise<AssetMovement[]> => {
  const res = await axios.get(`${API_URL}/assets/${assetId}/movements`);
  return res.data.data || res.data;
};

export const addAssetMovement = async (data: { assetId: string; location: string; movedBy: string }): Promise<AssetMovement> => {
  const res = await axios.post(`${API_URL}/assets/${data.assetId}/movements`, data);
  return res.data.data || res.data;
};

// ========================
// MAINTENANCE
// ========================
export const getMaintenanceHistory = async (assetId: string): Promise<Maintenance[]> => {
  const res = await axios.get(`${API_URL}/assets/${assetId}/maintenance`);
  return res.data.data || res.data;
};

export const addMaintenance = async (maintData: Omit<Maintenance, "id">): Promise<Maintenance> => {
  const res = await axios.post(`${API_URL}/maintenance`, maintData);
  return res.data.data || res.data;
};

// ========================
// DAMAGE REPORT
// ========================
export const getDamageReports = async (assetId: string): Promise<DamageReport[]> => {
  const res = await axios.get(`${API_URL}/assets/${assetId}/damage-reports`);
  return res.data.data || res.data;
};

export const addDamageReport = async (reportData: Omit<DamageReport, "id" | "status">): Promise<DamageReport> => {
  const res = await axios.post(`${API_URL}/damage-reports`, reportData);
  return res.data.data || res.data;
};

// ========================
// LOSS REPORT
// ========================
export const getLossReports = async (assetId: string): Promise<LossReport[]> => {
  const res = await axios.get(`${API_URL}/assets/${assetId}/loss-reports`);
  return res.data.data || res.data;
};

export const addLossReport = async (reportData: Omit<LossReport, "id" | "status">): Promise<LossReport> => {
  const res = await axios.post(`${API_URL}/loss-reports`, reportData);
  return res.data.data || res.data;
};

// ========================
// USERS
// ========================
export const getUsers = async (): Promise<User[]> => {
  const res = await axios.get(`${API_URL}/users`);
  return res.data.data || res.data;
};

// ========================
// DASHBOARD STATS
// ========================
export const getDashboardStats = async () => {
  const res = await axios.get(`${API_URL}/dashboard-stats`);
  return res.data.data || res.data;
};

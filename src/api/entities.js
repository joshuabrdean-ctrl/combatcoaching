import { base44 } from './base44Client';

export const Participant = base44.entities.Participant;
export const Cohort = base44.entities.Cohort;
export const Session = base44.entities.Session;
export const Announcement = base44.entities.Announcement;
export const Request = base44.entities.Request;
export const Resource = base44.entities.Resource;
export const Attendance = base44.entities.Attendance;

// Base44 built-in auth — used by staff only.
export const User = base44.auth;

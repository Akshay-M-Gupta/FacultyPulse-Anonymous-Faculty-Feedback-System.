// Unified Data Service Abstraction Layer
// Default implementation uses robust localStorage persistence.
// Designed with a pure Promise-based API for seamless plug-in to Supabase or any REST API backend.

import {
  INITIAL_DEPARTMENTS,
  INITIAL_FACULTY,
  INITIAL_SUBJECTS,
  INITIAL_FEEDBACK,
  INITIAL_SETTINGS,
  INITIAL_CLASSES
} from './seedData';
import {
  getAnonymousSessionId,
  hasSubmittedFeedback,
  recordSubmissionKey,
  clearSubmissionsRegistry
} from '../utils/session';

const STORAGE_KEYS = {
  DEPARTMENTS: 'facultypulse_departments_v1',
  FACULTY: 'facultypulse_faculty_v1',
  SUBJECTS: 'facultypulse_subjects_v1',
  FEEDBACK: 'facultypulse_feedback_v1',
  SETTINGS: 'facultypulse_settings_v1',
  CLASSES: 'facultypulse_classes_v1'
};

// Event emitter to notify active listeners of state mutations across tabs / components
const listeners = new Set();

export function subscribeToDataChanges(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function notifySubscribers(eventType, payload) {
  listeners.forEach(cb => {
    try {
      cb(eventType, payload);
    } catch (e) {
      console.error('Subscriber error:', e);
    }
  });
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Failed reading ${key}, falling back to initial seed data`, err);
    return fallback;
  }
}

function writeStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error(`Failed writing to ${key}:`, err);
  }
}

const localDataService = {
  /**
   * Initializes storage with seed data if keys are not present
   */
  async initialize() {
    if (!localStorage.getItem(STORAGE_KEYS.FEEDBACK)) {
      writeStorage(STORAGE_KEYS.DEPARTMENTS, INITIAL_DEPARTMENTS);
      writeStorage(STORAGE_KEYS.FACULTY, INITIAL_FACULTY);
      writeStorage(STORAGE_KEYS.SUBJECTS, INITIAL_SUBJECTS);
      writeStorage(STORAGE_KEYS.FEEDBACK, INITIAL_FEEDBACK);
      writeStorage(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
      writeStorage(STORAGE_KEYS.CLASSES, INITIAL_CLASSES);
    }
    return true;
  },

  async getDepartments() {
    return readStorage(STORAGE_KEYS.DEPARTMENTS, INITIAL_DEPARTMENTS);
  },

  async getFaculty() {
    return readStorage(STORAGE_KEYS.FACULTY, INITIAL_FACULTY);
  },

  async getFacultyById(id) {
    const faculty = await this.getFaculty();
    return faculty.find(f => f.id === id) || null;
  },

  async getSubjects() {
    return readStorage(STORAGE_KEYS.SUBJECTS, INITIAL_SUBJECTS);
  },

  async getClasses() {
    return readStorage(STORAGE_KEYS.CLASSES, INITIAL_CLASSES);
  },

  async getFeedback() {
    return readStorage(STORAGE_KEYS.FEEDBACK, INITIAL_FEEDBACK);
  },

  async getSettings() {
    return readStorage(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
  },

  async saveSettings(updated) {
    const current = await this.getSettings();
    const merged = { ...current, ...updated };
    writeStorage(STORAGE_KEYS.SETTINGS, merged);
    notifySubscribers('SETTINGS_UPDATED', merged);
    return merged;
  },

  /**
   * Submits anonymous feedback with strict duplicate detection
   */
  async submitFeedback(submission) {
    const { facultyId, subjectId, semester, departmentId, className, ratings, comment } = submission;

    if (!facultyId || !subjectId || !semester || !departmentId || !className) {
      throw new Error('All course selection fields are required.');
    }

    const requiredRatings = ['subjectKnowledge', 'clarity', 'communication', 'engagement', 'punctuality', 'satisfaction'];
    for (const key of requiredRatings) {
      const val = ratings?.[key];
      if (typeof val !== 'number' || val < 1 || val > 5) {
        throw new Error(`Rating for ${key} is required (1-5).`);
      }
    }

    // Duplicate protection check
    if (hasSubmittedFeedback(facultyId, subjectId, semester)) {
      throw new Error('You have already submitted feedback for this faculty and subject.');
    }

    const feedbackList = await this.getFeedback();
    const newRecord = {
      id: `fb-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      facultyId,
      subjectId,
      departmentId,
      semester: Number(semester),
      className,
      ratings: {
        subjectKnowledge: Number(ratings.subjectKnowledge),
        clarity: Number(ratings.clarity),
        communication: Number(ratings.communication),
        engagement: Number(ratings.engagement),
        punctuality: Number(ratings.punctuality),
        satisfaction: Number(ratings.satisfaction)
      },
      comment: (comment || '').trim().substring(0, 500),
      createdAt: new Date().toISOString(),
      anonymousSessionHash: 'hash-' + Math.random().toString(36).substring(2, 10)
    };

    feedbackList.unshift(newRecord);
    writeStorage(STORAGE_KEYS.FEEDBACK, feedbackList);

    // Record submission key in browser registry
    recordSubmissionKey(facultyId, subjectId, semester);

    notifySubscribers('FEEDBACK_SUBMITTED', newRecord);
    return newRecord;
  },

  /**
   * Restores clean seed data and clears duplicate prevention registry
   */
  async resetDemoData() {
    writeStorage(STORAGE_KEYS.DEPARTMENTS, INITIAL_DEPARTMENTS);
    writeStorage(STORAGE_KEYS.FACULTY, INITIAL_FACULTY);
    writeStorage(STORAGE_KEYS.SUBJECTS, INITIAL_SUBJECTS);
    writeStorage(STORAGE_KEYS.FEEDBACK, INITIAL_FEEDBACK);
    writeStorage(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
    writeStorage(STORAGE_KEYS.CLASSES, INITIAL_CLASSES);
    clearSubmissionsRegistry();

    notifySubscribers('DATA_RESET', null);
    return true;
  }
};

async function request(path, options = {}, admin = false) {
  const config = {...options, headers: {'Content-Type': 'application/json', ...options.headers}};
  let res = await fetch('/api/' + path, config);
  if (admin && res.status === 403) {
    const token = window.prompt('Enter the demo administrator token');
    if (!token) throw new Error('Administrator token required.');
    res = await fetch('/api/' + path, {...config, headers: {...config.headers, 'X-Admin-Token': token}});
  }
  const value = await res.json();
  if (!res.ok) throw new Error(value.error || 'API request failed.');
  return value;
}
const apiDataService = {
  async initialize() { await request('health'); return true; },
  getDepartments() { return request('departments'); },
  getFaculty() { return request('faculty'); },
  async getFacultyById(id) { return (await this.getFaculty()).find(f => f.id === id) || null; },
  getSubjects() { return request('subjects'); },
  getClasses() { return request('classes'); },
  getFeedback() { return request('feedback'); },
  getSettings() { return request('settings'); },
  async saveSettings(updated) {
    const result = await request('settings', {method:'PATCH', body:JSON.stringify(updated)}, true);
    notifySubscribers('SETTINGS_UPDATED', result);
    return result;
  },
  async submitFeedback(submission) {
    const result = await request('feedback', {method:'POST', body:JSON.stringify({...submission, sessionId:getAnonymousSessionId()})});
    recordSubmissionKey(submission.facultyId, submission.subjectId, submission.semester);
    notifySubscribers('FEEDBACK_SUBMITTED', result);
    return result;
  },
  async resetDemoData() {
    await request('reset', {method:'POST'}, true);
    clearSubmissionsRegistry();
    notifySubscribers('DATA_RESET', null);
    return true;
  }
};
export const dataService = import.meta.env?.VITE_STORAGE_MODE === 'local' ? localDataService : apiDataService;

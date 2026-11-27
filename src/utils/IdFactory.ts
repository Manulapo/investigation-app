import { SubmissionStatus } from "../types";

export const createMsgTurnId = (turnId: number, status: SubmissionStatus) => `msg_turn${turnId}_${status}`
export const createMsgHintId = (key: string, hintIndex: number) => `msg_hint_${key}_${hintIndex}`
export const createMsgInitialId = (contactId: string) => `msg_initial_${contactId}`
export const createMsgPrequestionId = (key: string) => `msg_prequestion_${key}`
export const createMsgStatusId = (status: SubmissionStatus) => `msg_${status}`
export const createNextMessageId = (prefix: string, sequence: number) => `${prefix}_${Date.now()}_${sequence}`
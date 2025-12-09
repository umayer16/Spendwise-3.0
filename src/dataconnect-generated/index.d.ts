import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, MutationRef, MutationPromise } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface Answer_Key {
  id: UUIDString;
  __typename?: 'Answer_Key';
}

export interface Comment_Key {
  id: UUIDString;
  __typename?: 'Comment_Key';
}

export interface CreateAnswerData {
  answer_insert: Answer_Key;
}

export interface CreateAnswerVariables {
  questionId: UUIDString;
  body: string;
}

export interface CreateQuestionData {
  question_insert: Question_Key;
}

export interface CreateQuestionVariables {
  body: string;
  title: string;
}

export interface GetQuestionData {
  question?: {
    id: UUIDString;
    title: string;
    body: string;
    author?: {
      id: UUIDString;
      username: string;
    } & User_Key;
      createdAt: TimestampString;
      updatedAt?: TimestampString | null;
  } & Question_Key;
}

export interface GetQuestionVariables {
  id: UUIDString;
}

export interface ListQuestionsData {
  questions: ({
    id: UUIDString;
    title: string;
    body: string;
    author?: {
      id: UUIDString;
      username: string;
    } & User_Key;
      createdAt: TimestampString;
      updatedAt?: TimestampString | null;
  } & Question_Key)[];
}

export interface QuestionTag_Key {
  questionId: UUIDString;
  tagId: UUIDString;
  __typename?: 'QuestionTag_Key';
}

export interface Question_Key {
  id: UUIDString;
  __typename?: 'Question_Key';
}

export interface Tag_Key {
  id: UUIDString;
  __typename?: 'Tag_Key';
}

export interface User_Key {
  id: UUIDString;
  __typename?: 'User_Key';
}

interface CreateQuestionRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateQuestionVariables): MutationRef<CreateQuestionData, CreateQuestionVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateQuestionVariables): MutationRef<CreateQuestionData, CreateQuestionVariables>;
  operationName: string;
}
export const createQuestionRef: CreateQuestionRef;

export function createQuestion(vars: CreateQuestionVariables): MutationPromise<CreateQuestionData, CreateQuestionVariables>;
export function createQuestion(dc: DataConnect, vars: CreateQuestionVariables): MutationPromise<CreateQuestionData, CreateQuestionVariables>;

interface GetQuestionRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetQuestionVariables): QueryRef<GetQuestionData, GetQuestionVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetQuestionVariables): QueryRef<GetQuestionData, GetQuestionVariables>;
  operationName: string;
}
export const getQuestionRef: GetQuestionRef;

export function getQuestion(vars: GetQuestionVariables): QueryPromise<GetQuestionData, GetQuestionVariables>;
export function getQuestion(dc: DataConnect, vars: GetQuestionVariables): QueryPromise<GetQuestionData, GetQuestionVariables>;

interface CreateAnswerRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateAnswerVariables): MutationRef<CreateAnswerData, CreateAnswerVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateAnswerVariables): MutationRef<CreateAnswerData, CreateAnswerVariables>;
  operationName: string;
}
export const createAnswerRef: CreateAnswerRef;

export function createAnswer(vars: CreateAnswerVariables): MutationPromise<CreateAnswerData, CreateAnswerVariables>;
export function createAnswer(dc: DataConnect, vars: CreateAnswerVariables): MutationPromise<CreateAnswerData, CreateAnswerVariables>;

interface ListQuestionsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListQuestionsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListQuestionsData, undefined>;
  operationName: string;
}
export const listQuestionsRef: ListQuestionsRef;

export function listQuestions(): QueryPromise<ListQuestionsData, undefined>;
export function listQuestions(dc: DataConnect): QueryPromise<ListQuestionsData, undefined>;


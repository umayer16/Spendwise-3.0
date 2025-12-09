import { CreateQuestionData, CreateQuestionVariables, GetQuestionData, GetQuestionVariables, CreateAnswerData, CreateAnswerVariables, ListQuestionsData } from '../';
import { UseDataConnectQueryResult, useDataConnectQueryOptions, UseDataConnectMutationResult, useDataConnectMutationOptions} from '@tanstack-query-firebase/react/data-connect';
import { UseQueryResult, UseMutationResult} from '@tanstack/react-query';
import { DataConnect } from 'firebase/data-connect';
import { FirebaseError } from 'firebase/app';


export function useCreateQuestion(options?: useDataConnectMutationOptions<CreateQuestionData, FirebaseError, CreateQuestionVariables>): UseDataConnectMutationResult<CreateQuestionData, CreateQuestionVariables>;
export function useCreateQuestion(dc: DataConnect, options?: useDataConnectMutationOptions<CreateQuestionData, FirebaseError, CreateQuestionVariables>): UseDataConnectMutationResult<CreateQuestionData, CreateQuestionVariables>;

export function useGetQuestion(vars: GetQuestionVariables, options?: useDataConnectQueryOptions<GetQuestionData>): UseDataConnectQueryResult<GetQuestionData, GetQuestionVariables>;
export function useGetQuestion(dc: DataConnect, vars: GetQuestionVariables, options?: useDataConnectQueryOptions<GetQuestionData>): UseDataConnectQueryResult<GetQuestionData, GetQuestionVariables>;

export function useCreateAnswer(options?: useDataConnectMutationOptions<CreateAnswerData, FirebaseError, CreateAnswerVariables>): UseDataConnectMutationResult<CreateAnswerData, CreateAnswerVariables>;
export function useCreateAnswer(dc: DataConnect, options?: useDataConnectMutationOptions<CreateAnswerData, FirebaseError, CreateAnswerVariables>): UseDataConnectMutationResult<CreateAnswerData, CreateAnswerVariables>;

export function useListQuestions(options?: useDataConnectQueryOptions<ListQuestionsData>): UseDataConnectQueryResult<ListQuestionsData, undefined>;
export function useListQuestions(dc: DataConnect, options?: useDataConnectQueryOptions<ListQuestionsData>): UseDataConnectQueryResult<ListQuestionsData, undefined>;

# Basic Usage

Always prioritize using a supported framework over using the generated SDK
directly. Supported frameworks simplify the developer experience and help ensure
best practices are followed.




### React
For each operation, there is a wrapper hook that can be used to call the operation.

Here are all of the hooks that get generated:
```ts
import { useCreateQuestion, useGetQuestion, useCreateAnswer, useListQuestions } from '@dataconnect/generated/react';
// The types of these hooks are available in react/index.d.ts

const { data, isPending, isSuccess, isError, error } = useCreateQuestion(createQuestionVars);

const { data, isPending, isSuccess, isError, error } = useGetQuestion(getQuestionVars);

const { data, isPending, isSuccess, isError, error } = useCreateAnswer(createAnswerVars);

const { data, isPending, isSuccess, isError, error } = useListQuestions();

```

Here's an example from a different generated SDK:

```ts
import { useListAllMovies } from '@dataconnect/generated/react';

function MyComponent() {
  const { isLoading, data, error } = useListAllMovies();
  if(isLoading) {
    return <div>Loading...</div>
  }
  if(error) {
    return <div> An Error Occurred: {error} </div>
  }
}

// App.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MyComponent from './my-component';

function App() {
  const queryClient = new QueryClient();
  return <QueryClientProvider client={queryClient}>
    <MyComponent />
  </QueryClientProvider>
}
```



## Advanced Usage
If a user is not using a supported framework, they can use the generated SDK directly.

Here's an example of how to use it with the first 5 operations:

```js
import { createQuestion, getQuestion, createAnswer, listQuestions } from '@dataconnect/generated';


// Operation CreateQuestion:  For variables, look at type CreateQuestionVars in ../index.d.ts
const { data } = await CreateQuestion(dataConnect, createQuestionVars);

// Operation GetQuestion:  For variables, look at type GetQuestionVars in ../index.d.ts
const { data } = await GetQuestion(dataConnect, getQuestionVars);

// Operation CreateAnswer:  For variables, look at type CreateAnswerVars in ../index.d.ts
const { data } = await CreateAnswer(dataConnect, createAnswerVars);

// Operation ListQuestions: 
const { data } = await ListQuestions(dataConnect);


```
export interface RequestState<T>{
  message: string;
  loading : boolean ,
  success : boolean,
  error : 'string' | null ,
  data : T | null
}

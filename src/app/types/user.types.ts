export type User = {
  _id : string ,
  first_name : string ,
  last_name : string ,
  role : "user" | "admin" ,
  image : string ,
  email : string ,
  password : string
}

export type SignupUser = Omit<User,'role'|'_id'> ;

export type LoginUser = Pick <User,'email'| 'password'> & {rememberMe:boolean};

export type LoginResponse = {status : string , token : string } & Pick <User,'role'|'first_name'|'last_name' |'image'>;

export type SignUpResponse = {status : string , message :string } & {data : Omit<User,'password'>};


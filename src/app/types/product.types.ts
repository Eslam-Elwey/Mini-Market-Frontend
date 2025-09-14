export type Product = {
  _id: string;
  name: string;
  description: string;
  quantity: number;
  price: number;
  image: string;
};

export type ProductResponse = {
  status: string;
  data: {
    products: Product[];
  };
};

import axios from "axios";

const KEY = "1075466ef873694a0ba7257d6db9785e";

export const uploadImage = async (file: File): Promise<string> => {
  const form = new FormData();
  form.append("image", file);
  const res = await axios.post(`https://api.imgbb.com/1/upload?key=${KEY}`, form);
  return res.data.data.url;
};
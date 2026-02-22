// import axios from "axios";

// const api = axios.create({
//     baseURL: import.meta.env.VITE_BASEURL || 'http://localhost:3000/'
// })

// export default api;

import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_BASEURL || "http://localhost:3000",
  // REMOVE the headers object entirely or just remove Content-Type
  withCredentials: false, 
});

export default api;
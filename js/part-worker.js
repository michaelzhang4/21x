// A helper thread for the engine (js/engine-worker.js): holds one part of the network and works
// out that part's share of every layer. The page creates it and sends it a MessagePort that is
// connected to the engine worker; see js/parts.js.
import { servePart } from "./parts.js";

self.onmessage = ({ data }) => {
  if (data && data.type === "port") servePart(data.port);
};

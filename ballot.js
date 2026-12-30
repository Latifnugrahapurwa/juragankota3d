// Pilihan ditujukan ke host. Perangkat host tetap dipercaya sebagai penghitung suara.
const algorithm = { name: "RSA-OAEP", hash: "SHA-256" };
export async function ballotBox() {
  const keys = await crypto.subtle.generateKey(
    {
      ...algorithm,
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
    },
    false,
    ["encrypt", "decrypt"],
  );
  const publicKey = await crypto.subtle.exportKey("jwk", keys.publicKey);
  return {
    publicKey,
    async read(packet, seat, n) {
      if (!Array.isArray(packet) || packet.length !== 256) return null;
      const bytes = await crypto.subtle.decrypt(
        { name: algorithm.name },
        keys.privateKey,
        new Uint8Array(packet),
      );
      const v = JSON.parse(new TextDecoder().decode(bytes));
      return v.seat === seat && v.n === n
        ? { type: "vote", n, choice: v.choice }
        : null;
    },
  };
}
export async function sealVote(publicKey, seat, n, choice) {
  const key = await crypto.subtle.importKey(
    "jwk",
    publicKey,
    algorithm,
    false,
    ["encrypt"],
  );
  const input = new TextEncoder().encode(JSON.stringify({ seat, n, choice }));
  return Array.from(
    new Uint8Array(
      await crypto.subtle.encrypt({ name: algorithm.name }, key, input),
    ),
  );
}

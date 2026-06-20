import fs from "fs/promises";

export async function readFile(filepath, isParse) {
  if (!filepath) {
    return console.log("file not provided");
  }

  const readData = await fs.readFile(filepath, "utf-8");

  return isParse ? JSON.parse(readData) : readData;
}

export async function writeFile(filepath, data) {
  if (!filepath) {
    return console.log("file not provided");
  }

  await fs.writeFile(
    filepath,
    typeof data === "string" ? data : JSON.stringify(data),
  );
  console.log("written successfully");
}

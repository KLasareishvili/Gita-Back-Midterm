#!/usr/bin/env node
// 1) უნდა გქონდეს CRUD ფუნქციონალი: შექმნა, წაკითხვა, განახლება, წაშლა, getById.
// ყოველ ხარჯს უნდა ჰქონდეს მინიმუმ 4 ველი: category, price, id, createdAt.
// ეს ველები სავალდებულოა, დანარჩენი სურვილისამებრ შეგიძლია დაამატო.
// გაითვალისწინეთ id და createdAt სისტემამ თავად უნდა მიანიჭოს.

// 2) დაამატეთ სორტირების ფუნქციონალი
// თუ გაუშვებ `expense-cli show --asc` ან `expense-cli show --desc`, უნდა დაგიბრუნოს ხარჯები დალაგებული createdAt-ის მიხედვით.

// 3) უნდა დაამატო კატეგორიის ფილტრი.
// მაგალითად `expense-cli show -c shopping` ან `expense-cli show --category shopping` უნდა აჩვენებდეს მხოლოდ იმ ხარჯებს, რომელთა კატეგორიაა shopping.

// 4) უნდა ჰქონდეს ძებნა თარიღით.
// მაგალითად `expense-cli search 2025-01-02` უნდა აბრუნებდეს ყველა ხარჯს 2025 წლის 2 იანვრისთვის.

// 5) უნდა ჰქონდეს ვალიდაცია შექმნისას.
// თუ ხარჯის თანხა ნაკლებია 10-ზე, პროგრამამ უნდა დააბრუნოს შეცდომა. ასევე დაამატეთ ფეჯინეიშენი.

import { Command } from "commander";
import { readFile, writeFile } from "./utils/fs.utils.js";

const program = new Command();

program.name("expense-cli").description("Expense CRUD cli").version("1.0.0");

program
  .command("show")
  .option("-s, --sort <sort>", "sorts by createdAt")
  .option("-p, --page <page>", "page", 1)
  .option("-t, --take <take>", "take", 10)
  .option("-c, --category <category>", "expense category")
  .action(async (opts) => {
    let expenses = await readFile("expenses.json", true);

    if (opts.category) {
      expenses = expenses.filter((e) =>
        e.category.toLowerCase().startsWith(opts.category.toLowerCase()),
      );
    }

    if (opts.sort === "asc") {
      expenses.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    }
    if (opts.sort === "desc") {
      expenses.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    const page = Math.max(1, Number(opts.page));
    const take = Math.min(20, Number(opts.take));
    const result = expenses.slice(take * (page - 1), page * take);

    console.log(result);
  });

program
  .command("add")
  .description("adds a new expense")
  .argument("<category>", "expense category")
  .argument("<price>", "expense cost")
  .action(async (category, price) => {
    const expenses = await readFile("expenses.json", true);
    const lastId = expenses[expenses.length - 1]?.id || 0;

    if (isNaN(Number(price)) || Number(price) < 10) {
      console.log("price is less than 10");
      return;
    }

    const newExpense = {
      id: lastId + 1,
      category,
      price: Number(price),
      createdAt: new Date().toISOString(),
    };

    expenses.push(newExpense);
    await writeFile("expenses.json", expenses);
  });

program
  .command("search")
  .argument("<date>", "expense date")
  .action(async (date) => {
    const expenses = await readFile("expenses.json", true);
    const filteredByDate = expenses.filter(
      (e) => e.createdAt.slice(0, 10) === date,
    );
    console.log(filteredByDate);
    return;
  });

program
  .command("delete")
  .description("deletes an expense")
  .argument("<id>", "unique id of expense")
  .action(async (id) => {
    const expenses = await readFile("expenses.json", true);
    const index = expenses.findIndex((exp) => exp.id === Number(id));

    if (index === -1) {
      console.log("Expense not found");
      return;
    }

    const deletedExpense = expenses.splice(index, 1);
    await writeFile("expenses.json", expenses);

    console.log(`Deleted expense: ${JSON.stringify(deletedExpense[0])}`);
  });

program
  .command("update")
  .description("updates an expense")
  .argument("<id>", "unique id of expense")
  .option("-c, --category <category>", "category")
  .option("-p, --price <price>", "price")
  .action(async (id, opts) => {
    const expenses = await readFile("expenses.json", true);
    const index = expenses.findIndex((exp) => exp.id === Number(id));

    if (index === -1) {
      console.log("Expense not found");
      return;
    }

    const updateReq = {};

    if (opts.category) {
      updateReq["category"] = opts.category;
    }
    if (opts.price) {
      updateReq["price"] = Number(opts.price);
    }

    expenses[index] = {
      ...expenses[index],
      ...updateReq,
    };

    await writeFile("expenses.json", expenses);
  });

program
  .command("get")
  .argument("<id>", "unique id of expense")
  .action(async (id) => {
    const expenses = await readFile("expenses.json", true);
    const expense = expenses.find((e) => e.id === Number(id));
    console.log(expense ?? "Expense not found");
  });

program.parse();

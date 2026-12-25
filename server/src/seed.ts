/** Creates tables and loads the same catalogue the frontend uses. Run: npm run db:init */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { pool } from "./db";
import { config } from "./config";
import { DISHES } from "../../web/src/data/menu";
import { INGREDIENTS } from "../../web/src/data/ingredients";

const here = dirname(fileURLToPath(import.meta.url));

async function main() {
  await pool.query(readFileSync(join(here, "schema.sql"), "utf8"));

  for (const i of Object.values(INGREDIENTS)) {
    await pool.query(
      `INSERT INTO ingredients (id,name,price,kcal,veg,allergens) VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (id) DO UPDATE SET name=$2, price=$3, kcal=$4, veg=$5, allergens=$6`,
      [i.id, i.name, i.price, i.kcal, i.veg, i.allergens ?? []]
    );
  }
  for (const d of DISHES) {
    await pool.query(
      `INSERT INTO dishes (id,name,cuisine,veg,price,prep_mins,stock) VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (id) DO UPDATE SET name=$2, cuisine=$3, veg=$4, price=$5, prep_mins=$6`,
      [d.id, d.name, d.cuisine, d.veg, d.price, d.prepMins, config.defaultStock]
    );
    await pool.query("DELETE FROM dish_ingredients WHERE dish_id=$1", [d.id]);
    for (const [pos, b] of d.base.entries()) {
      await pool.query(
        "INSERT INTO dish_ingredients VALUES ($1,$2,'base',$3,$4)",
        [d.id, b.id, b.removable, pos]
      );
    }
    for (const [pos, e] of d.extras.entries()) {
      await pool.query("INSERT INTO dish_ingredients VALUES ($1,$2,'extra',TRUE,$3)", [d.id, e, pos]);
    }
  }
  console.log(`Seeded ${DISHES.length} dishes and ${Object.keys(INGREDIENTS).length} ingredients`);
  await pool.end();
}

main().catch((e) => { console.error(e); process.exit(1); });

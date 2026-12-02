# laravel-rust-example

A Laravel for Rust application that lets you build a Bangladesh address one selection at a time. Choose a **division → district → upazila → union** to see the selected address. The React page shows English and Bangla names and loads each list from MySQL when you choose its parent. Changing a parent clears the selections below it.

The backend uses the models, relationships, migrations, and seed data from [laravel-bangladesh-geocode](https://crates.io/crates/laravel-bangladesh-geocode). Inertia connects the Rust handlers to the React and TypeScript frontend, styled with Tailwind CSS.

## Run locally

You’ll need Rust 1.99 or newer with Cargo, Node.js and npm (Node 24.11+ within the 24.x line works), and a running MySQL server. Run the commands below from the application root.

### 1. Configure MySQL

Use an existing database named `rust`, or create it from a MySQL session.

```sql
CREATE DATABASE IF NOT EXISTS rust CHARACTER SET utf8mb4;
```

On a fresh checkout, copy the environment template.

```sh
cp .env.example .env
```

If you already have a local `.env`, edit it directly. Set the MySQL credentials in the connection URL.

```dotenv
DB_CONNECTION=mysql
DATABASE_URL=mysql://USERNAME:PASSWORD@127.0.0.1:3306/rust
```

### 2. Install dependencies and load the data

```sh
npm ci
```

If `APP_KEY` is empty in your new `.env`, generate it once.

```sh
cargo run -- key:generate
```

Run the migrations, then import the address data. The migrations also create the tables used by the app’s database-backed sessions, cache, and queue.

```sh
cargo run -- migrate
cargo run -- BangladeshGeocode:setup
```

Setup imports divisions, districts, upazilas, unions, and post offices. The app already registers the package’s service provider in [src/app.rs](src/app.rs). If you have the Laravel launcher installed, you can also run these commands as `laravel migrate` and `laravel BangladeshGeocode:setup`.

### 3. Open the address selector

```sh
npm run dev
```

This starts the Rust server, queue worker, and Vite development server. Open the [address selector](http://localhost:8000/locations), or follow **Bangladesh locations** from the [home page](http://localhost:8000/).

Try **Chattagram → Comilla → Debidwar → Subil**. The page displays the address as **Subil, Debidwar, Comilla, Chattagram**. Switch the division to **Dhaka** to load its districts and start a new selection.

## How the dropdowns work

The first request renders an Inertia page with the division options. Each later selection requests only the children of the chosen parent. The three child endpoints return JSON arrays containing `id`, `name`, and `bn_name`, sorted by name. An unknown parent ID returns HTTP 404.

| GET route | Result |
| --- | --- |
| `/locations` | Address page with the initial list of divisions |
| `/locations/divisions/{division}/districts` | Districts in the selected division |
| `/locations/districts/{district}/upazilas` | Upazilas in the selected district |
| `/locations/upazilas/{upazila}/unions` | Unions in the selected upazila |

For example, open [the districts for division 1](http://localhost:8000/locations/divisions/1/districts) to inspect the same response the dropdown uses. The route definitions, database queries, and selection state live in [web.rs](src/routes/web.rs), [locations.rs](src/http/handlers/locations.rs), and [Locations.tsx](resources/js/pages/Locations.tsx).

## Refresh geocode data

After upgrading the geocode package, refresh the core tables with the bundled records. This updates matching IDs and restores missing records.

```sh
cargo run -- BangladeshGeocode:addnew
```

To include pourashavas (municipalities) in the union dropdown, run the optional import after setup. The package stores them in the same `unions` table.

```sh
cargo run -- BangladeshGeocode:addpourashava
```

## Tests and frontend checks

The HTTP tests use isolated MySQL database copies. The test account needs permission to create those databases. Run the full suite with `cargo test`, or just the [location feature tests](tests/locations.rs) with `cargo test --test locations`. They check the initial division list, parent-scoped results, and missing-parent responses.

```sh
npm run types:check
npm run check
npm run build
```

## License

[MIT](LICENSE.md)

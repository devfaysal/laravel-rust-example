use laravel::testing::prelude::*;
use laravel_bangladesh_geocode::seeders;

#[laravel::test]
async fn locations_starts_with_divisions_and_lists_children_of_each_parent(app: Application) {
    app.seed(seeders::bangladesh_geocode).await;
    app.get("/locations")
        .await
        .assert_inertia()
        .component("Locations")
        .contains("divisions", json!({"id": 6, "name": "Dhaka", "bn_name": "ঢাকা"}))
        .missing("unions");

    for (path, count, first) in [
        ("/locations/divisions/1/districts", 11, "Bandarban"),
        ("/locations/districts/1/upazilas", 17, "Barura"),
        ("/locations/upazilas/1/unions", 15, "Barkamta"),
    ] {
        app.get(path)
            .await
            .assert_ok()
            .assert_json_count(count)
            .assert_json_path("0.name", first);
    }
}

#[laravel::test]
async fn locations_returns_not_found_for_missing_parents(app: Application) {
    for path in [
        "/locations/divisions/99999/districts",
        "/locations/districts/99999/upazilas",
        "/locations/upazilas/99999/unions",
    ] {
        app.get(path).await.assert_not_found();
    }
}

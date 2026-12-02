use laravel::db::{Builder, FromRow};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel_bangladesh_geocode::models::{District, Division, Union, Upazila};
use serde::Serialize;

#[derive(FromRow, Serialize)]
pub struct LocationOption {
    id: i64,
    name: String,
    bn_name: Option<String>,
}

async fn options(query: Builder) -> laravel::Result<Vec<LocationOption>> {
    query
        .add_select(["name", "bn_name"])
        .order_by("name")
        .order_by("id")
        .get()
        .await
}

pub async fn index() -> laravel::Result<Page> {
    let divisions = options(Division::query().select_column(Division::id)).await?;
    Ok(inertia::render("Locations", props! { divisions }))
}

pub mod districts {
    use super::*;

    pub async fn index(division: Division) -> laravel::Result<Json<Vec<LocationOption>>> {
        Ok(Json(options(division.districts().select_column(District::id)).await?))
    }
}

pub mod upazilas {
    use super::*;

    pub async fn index(district: District) -> laravel::Result<Json<Vec<LocationOption>>> {
        Ok(Json(options(district.upazilas().select_column(Upazila::id)).await?))
    }
}

pub mod unions {
    use super::*;

    pub async fn index(upazila: Upazila) -> laravel::Result<Json<Vec<LocationOption>>> {
        Ok(Json(options(upazila.unions().select_column(Union::id)).await?))
    }
}

use laravel::prelude::*;

use crate::http::handlers::{locations, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    route.get("/locations", locations::index);
    route.get("/locations/divisions/{division}/districts", locations::districts::index);
    route.get("/locations/districts/{district}/upazilas", locations::upazilas::index);
    route.get("/locations/upazilas/{upazila}/unions", locations::unions::index);

    route.fallback(async || laravel::abort(404));
}

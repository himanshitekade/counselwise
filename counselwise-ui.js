
/* ==========================================
   COUNSELWISE — UI INTERACTIONS
   Popular search functionality
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    const searchForm = document.querySelector(".search-form");

    const searchInput = document.getElementById("search");

    const submitButton = document.querySelector(".primary-button");

    const searchChips = document.querySelectorAll(".search-chip");


    // Ensure the required elements exist.

    if (!searchForm || !searchInput || !submitButton) {
        return;
    }


    // Keep popular search buttons disabled
    // until selection-list data is loaded.

    function updateSearchChips() {

        searchChips.forEach(function (chip) {

            chip.disabled = submitButton.disabled;

        });

    }


    // Monitor the existing search button.

    const observer = new MutationObserver(updateSearchChips);

    observer.observe(submitButton, {

        attributes: true,

        attributeFilter: ["disabled"]

    });

    updateSearchChips();


    // Execute popular searches.

    searchChips.forEach(function (chip) {

        chip.addEventListener("click", function () {

            if (submitButton.disabled) {
                return;
            }

            const query = chip.dataset.query;

            if (!query) {
                return;
            }

            searchInput.value = query;

            searchInput.dispatchEvent(

                new Event("input", {

                    bubbles: true

                })

            );

            searchForm.requestSubmit(submitButton);

        });

    });

});

$(document).ready(function () {

    // TMDB API configuration

    const apiURL = "https://api.themoviedb.org/3";
    const imageURL = "https://image.tmdb.org/t/p/w500";
    let token = "";
    let currentPage = 1;
    let totalPages = 1;
    let currentView = "popular";
    let currentSearch = "";
    let watchlist = JSON.parse(localStorage.getItem("framefinderWatchlist")) || [];
    let suggestionTimer;

    // AJAX request function


    function apiRequest(endpoint, parameters) {
        return $.ajax({
            url: apiURL + endpoint,
            method: "GET",
            dataType: "json",
            data: parameters,
            headers: {
                Authorization: "Bearer " + token,
                Accept: "application/json"
            }
        });
    }
        // TMDB connection dialog

        $("#connection").click(function () {
            $("#settings")[0].showModal();
        });
        $("#settings .close").click(function () {
            $("#settings")[0].close();
        });
    
        // Connect to TMDB

        $("#connect-form").submit(function (event) {
            event.preventDefault();
            token = $("#token").val().trim();
    
            $("#connect-status").text("Connecting to TMDB...");
            apiRequest("/genre/movie/list", {
                language: "en"
            })
            .done(function (data) {
                console.log(data);
                populateGenres(data.genres);
    
                $("#connect-status").text("Connected successfully!");
                $("#source").text("Connected to TMDB.");
                $("#token").val("");
                $("#settings")[0].close();
            
                if (window.location.hash === "#discover") {
                    showDiscover();
                    } else {
                window.location.hash = "#discover";
}
            })
            .fail(function () {
                token = "";
                $("#connect-status").text(
                    "Unable to connect. Please check your access token."
                );
            });
        });

    // Retrieve popular movies


    function loadPopularMovies() {
        currentView = "popular";
    
        $("#heading").text("Popular movies");
        $("#status").text("Loading movies...");
    
        apiRequest("/movie/popular", {
            language: "en-US",
            page: currentPage
        })
        .done(function (data) {
            displayMovies(data.results);
            totalPages = Math.min(data.total_pages, 500);
            updatePagination();
            $("#status").text(data.results.length + " movies displayed.");
        })
        .fail(function () {
            $("#status").text("Unable to load movies.");
        });
    }

    // Display movie cards


    function displayMovies(movies) {
        $("#movies").empty();

        $.each(movies, function (index, movie) {
            let card = $("<li>").addClass("card");
            let movieButton = $("<button>")
                .addClass("movie-link")
                .attr("type", "button");
            if (movie.poster_path) {
                movieButton.append(
                    $("<img>")
                        .addClass("poster")
                        .attr("src", imageURL + movie.poster_path)
                        .attr("alt", "Movie poster for " + movie.title)
                );
            }

            movieButton.append(
                $("<span>")
                    .addClass("card-title")
                    .text(movie.title)
            );
            movieButton.append(
                $("<span>")
                    .addClass("card-meta")
                    .text(movie.release_date + " | Rating: " + movie.vote_average)
            );
            movieButton.click(function () {
                showMovieDetails(movie.id);
            });
            card.append(movieButton);
            card.append(createSaveButton(movie));
            $("#movies").append(card);
        });
    }

    // Movie search

$("#search-form").submit(function (event) {
    event.preventDefault();
    clearTimeout(suggestionTimer);
    $("#suggestions").empty().prop("hidden", true);
    $("#suggestion-status").text("");

    currentPage = 1;
    $("#genre").val("");
    $("#sort").val("popularity.desc");

    let query = $("#search").val().trim();

    if (query === "") {
        $("#heading").text("Popular movies");
        loadPopularMovies();
        return;
    }

    searchMovies(query);
});

function searchMovies(query) {
    currentView = "search";
    currentSearch = query;

    $("#heading").text("Search results for " + query);
    $("#status").text("Searching for movies...");

    apiRequest("/search/movie", {
        query: query,
        language: "en-US",
        include_adult: false,
        page: currentPage
    })
    .done(function (data) {
        displayMovies(data.results);
        totalPages = Math.min(data.total_pages, 500);
        updatePagination();

        if (data.results.length === 0) {
            $("#status").text("No movies found.");
        } else {
            $("#status").text(data.results.length + " movies displayed.");
        }
    })
    .fail(function () {
        $("#status").text("Unable to search for movies.");
    });
}
    // Populate genre dropdown

    function populateGenres(genres) {
        $("#genre").empty();
        $("#genre").append(
            $("<option>").val("").text("All genres")
        );

        $.each(genres, function (index, genre) {
            $("#genre").append(
                $("<option>")
                    .val(genre.id)
                    .text(genre.name)
            );
        });
    }

    // Genre filtering and sorting

$("#genre, #sort").change(function () {
    currentPage = 1;
    discoverMovies();
});

function discoverMovies() {
    currentView = "discover";

    let genre = $("#genre").val();
    let sort = $("#sort").val();

    $("#search").val("");
    $("#heading").text("Discover movies");
    $("#status").text("Loading movies...");

    apiRequest("/discover/movie", {
        language: "en-US",
        with_genres: genre,
        sort_by: sort,
        include_adult: false,
        page: currentPage
    })
    .done(function (data) {
        displayMovies(data.results);
        totalPages = Math.min(data.total_pages, 500);
        updatePagination();
        $("#status").text(data.results.length + " movies displayed.");
    })
    .fail(function () {
        $("#status").text("Unable to load movies.");
    });
}

// Pagination

function updatePagination() {
    $("#pagination").prop("hidden", totalPages <= 1);

    $("#page").text("Page " + currentPage + " of " + totalPages);

    $("#prev").prop("disabled", currentPage <= 1);
    $("#next").prop("disabled", currentPage >= totalPages);
}

function loadCurrentPage() {
    if (currentView === "search") {
        searchMovies(currentSearch);
    } else if (currentView === "discover") {
        discoverMovies();
    } else {
        loadPopularMovies();
    }
}

$("#prev").click(function () {
    if (currentPage > 1) {
        currentPage--;
        loadCurrentPage();
    }
});

$("#next").click(function () {
    if (currentPage < totalPages) {
        currentPage++;
        loadCurrentPage();
    }
});

    // Retrieve movie details

    function showMovieDetails(movieID) {
        $("#detail-content").empty();

        $("#detail-content").append(
            $("<h2>").attr("id", "detail-title").text("Loading movie details...")
        );

        $("#details")[0].showModal();

        apiRequest("/movie/" + movieID, {
            language: "en-US",
            append_to_response: "credits"
        })
        .done(function (data) {
            displayMovieDetails(data);
        })
        .fail(function () {
            $("#detail-title").text("Unable to load movie details.");
        });
    }

    // Display movie details

    function displayMovieDetails(movie) {
        $("#detail-content").empty();

        let layout = $("<div>").addClass("detail-layout");
        let information = $("<div>");

        if (movie.poster_path) {
            layout.append(
                $("<img>")
                    .addClass("poster")
                    .attr("src", imageURL + movie.poster_path)
                    .attr("alt", "Movie poster for " + movie.title)
            );
        }

        information.append(
            $("<h2>")
                .attr("id", "detail-title")
                .text(movie.title)
        );

        information.append(
            $("<p>").text("Release date: " + movie.release_date)
        );

        information.append(
            $("<p>").text("Rating: " + movie.vote_average.toFixed(1) + "/10")
        );

        information.append(
            $("<p>").text("Runtime: " + movie.runtime + " minutes")
        );

        let genres = movie.genres.map(function (genre) {
            return genre.name;
        });

        information.append(
            $("<p>").text("Genres: " + genres.join(", "))
        );

        information.append(
            $("<h3>").text("Overview")
        );

        information.append(
            $("<p>").text(movie.overview || "No description available.")
        );

        let cast = movie.credits.cast.slice(0, 6).map(function (actor) {
            return actor.name;
        });

        information.append(
            $("<h3>").text("Cast")
        );

        information.append(
            $("<p>").text(cast.join(", ") || "Cast unavailable.")
        );

        information.append(createSaveButton(movie));

        layout.append(information);
        $("#detail-content").append(layout);
    }

    // Close movie details

    $("#details .close").click(function () {
        $("#details")[0].close();
    });

     // Watchlist and localStorage

        function isSaved(movieID) {
            return watchlist.some(function (movie) {
                return movie.id === movieID;
            });
        }
    
        function createSaveButton(movie) {
            let saved = isSaved(movie.id);
    
            let button = $("<button>")
                .addClass("save")
                .attr("type", "button")
                .attr("data-movie-id", movie.id)
                .attr("aria-pressed", saved)
                .attr("aria-label", "Watchlist: " + movie.title)
                .text(saved ? "Remove from watchlist" : "+ Watchlist");
    
            button.click(function () {
                toggleWatchlist(movie);
            });
    
            return button;
        }
    
        function toggleWatchlist(movie) {
            if (isSaved(movie.id)) {
                watchlist = watchlist.filter(function (item) {
                    return item.id !== movie.id;
                });
    
                $("#status").text(movie.title + " removed from watchlist.");
            } else {
                watchlist.push(movie);
    
                $("#status").text(movie.title + " added to watchlist.");
            }
    
            localStorage.setItem(
                "framefinderWatchlist",
                JSON.stringify(watchlist)
            );
    
            updateWatchlistCount();

            if (currentView === "watchlist") {
            displayWatchlist();
}

            $(".save").each(function () {
                let movieID = Number($(this).attr("data-movie-id"));
                let saved = isSaved(movieID);
    
                $(this)
                    .attr("aria-pressed", saved)
                    .text(saved ? "Remove from watchlist" : "+ Watchlist");
            });
        }
    
        function updateWatchlistCount() {
            $("#count").text(watchlist.length);
        }
    
        updateWatchlistCount();

     // Watchlist view

    function displayWatchlist() {
        currentView = "watchlist";

        $("#hero").prop("hidden", true);
        $("#filters").prop("hidden", true);
        $("#pagination").prop("hidden", true);

        $("#heading").text("Your watchlist");

        $("#nav-watchlist").attr("aria-current", "page");
        $("#nav-discover").removeAttr("aria-current");

        displayMovies(watchlist);

        if (watchlist.length === 0) {
            $("#status").text("Your watchlist is empty.");
        } else {
            $("#status").text(watchlist.length + " movies in your watchlist.");
        }
    }

    // Discover view

    function showDiscover() {
        $("#hero").prop("hidden", false);
        $("#filters").prop("hidden", false);

        $("#nav-discover").attr("aria-current", "page");
        $("#nav-watchlist").removeAttr("aria-current");

        $("#search").val("");
        $("#genre").val("");
        $("#sort").val("popularity.desc");

        currentPage = 1;
        currentView = "popular";

        if (token !== "") {
            loadPopularMovies();
        } else {
            $("#movies").empty();
            $("#heading").text("Popular movies");
            $("#pagination").prop("hidden", true);
            $("#status").text("Connect to TMDB to discover movies.");
        }
    }

    // SPA navigation

    function navigate() {
        if (window.location.hash === "#watchlist") {
            displayWatchlist();
        } else {
            showDiscover();
        }
    }

    $(window).on("hashchange", function () {
        if (window.location.hash !== "#main") {
            navigate();
            $("#heading").focus();
        }
    });

    navigate();

    // Search suggestions

        $("#search").on("input", function () {
            let query = $(this).val().trim();
    
            clearTimeout(suggestionTimer);
    
            $("#suggestions").empty().prop("hidden", true);
    
            if (query.length < 2 || token === "") {
                return;
            }
    
            suggestionTimer = setTimeout(function () {
                apiRequest("/search/movie", {
                    query: query,
                    language: "en-US",
                    include_adult: false
                })
                .done(function (data) {
                    if ($("#search").val().trim() !== query ||
                        currentView === "watchlist") {
                        return;
                    }
    
                    let suggestions = data.results.slice(0, 5);
    
                    $("#suggestions").empty();
    
                    $.each(suggestions, function (index, movie) {
                        let button = $("<button>")
                            .attr("type", "button")
                            .text(movie.title);
    
                        button.click(function () {
                            $("#search").val(movie.title);
                            $("#suggestions").empty().prop("hidden", true);
                            $("#search-form").submit();
                        });
    
                        $("#suggestions").append(
                            $("<li>").append(button)
                        );
                    });
    
                    $("#suggestions").prop(
                        "hidden", suggestions.length === 0
                    );
    
                    $("#suggestion-status").text(
                        suggestions.length + " suggestions available."
                    );
                });
            }, 400);
        });
    
    // Hide search suggestions
    
        $(document).click(function (event) {
            if ($(event.target).closest("#search-form").length === 0) {
                $("#suggestions").prop("hidden", true);
            }
        });
    
        $("#search-form").on("keydown", function (event) {
            if (event.key === "Escape") {
                $("#suggestions").prop("hidden", true);
                $("#search").focus();
            }
        });


    console.log("Framefinder is ready!");

});
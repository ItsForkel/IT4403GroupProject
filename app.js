$(document).ready(function () {

    // TMDB API configuration

    const apiURL = "https://api.themoviedb.org/3";
    const imageURL = "https://image.tmdb.org/t/p/w500";
    let token = "";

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
                loadPopularMovies();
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
        $("#status").text("Loading movies...");

        apiRequest("/movie/popular", {
            language: "en-US",
            page: 1
        })
        .done(function (data) {
            displayMovies(data.results);
            $("#status").text("");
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
            card.append(movieButton);
            $("#movies").append(card);
        });
    }
    // Movie search

    $("#search-form").submit(function (event) {
        event.preventDefault();

        let query = $("#search").val().trim();

        if (query === "") {
            $("#heading").text("Popular movies");
            loadPopularMovies();
            return;
        }

        searchMovies(query);
    });

    function searchMovies(query) {
        $("#heading").text("Search results for " + query);
        $("#status").text("Searching for movies...");

        apiRequest("/search/movie", {
            query: query,
            language: "en-US",
            include_adult: false,
            page: 1
        })
        .done(function (data) {
            displayMovies(data.results);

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
        discoverMovies();
    });

    function discoverMovies() {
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
            page: 1
        })
        .done(function (data) {
            displayMovies(data.results);
            $("#status").text(data.results.length + " movies displayed.");
        })
        .fail(function () {
            $("#status").text("Unable to load movies.");
        });
    }

    console.log("Framefinder is ready!");

});
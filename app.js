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
    
                $("#connect-status").text("Connected successfully!");
                $("#source").text("Connected to TMDB.");
                $("#token").val("");
                $("#settings")[0].close();
            })
            .fail(function () {
                token = "";
                $("#connect-status").text(
                    "Unable to connect. Please check your access token."
                );
            });
        });
    console.log("Framefinder is ready!");

});
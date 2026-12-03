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
    console.log("Framefinder is ready!");

});
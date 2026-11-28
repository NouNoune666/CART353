// runs function only once whole page has loaded
window.onload = go;

async function go() {

    // ------------- MAP SETUP ------------

    // my api key
    const key = '7vKeZnHekBMfDZnpSUkw';
    // URL of my MapTiler map style
    const styleURL = 'https://api.maptiler.com/maps/01a14c50-96ac-7805-8ea9-dc914492797a/style.json?key=' + key;
    // creates leaflet map inside the div and centers on Villeray #vivreVilleray
    const map = L.map(document.getElementById('map')).setView([45.547307, -73.618364], 16); //latitude, longtitude, zoom
    // adds MapTiler design on top of the leaflet map
    const mtLayer = L.maptiler.maptilerLayer({
        apiKey: key,
        style: styleURL,
    }).addTo(map);


    // ------------- CHARACTER ------------
    // starting position + info of character
    let originalLatitude = 45.54812686724733;
    let originalLongitude = -73.61843611951373;
    let characterRadius = 10;
    let characterMovement = 0.0001

    // character is now a black dot on the map, might change later
    let myCircle = new L.CircleMarker([originalLatitude, originalLongitude], {
        color: 'black',
        radius: characterRadius,
    }).addTo(map)

    // character movement based on the keys pressed
    window.addEventListener("keydown", function (e) {
        console.log(e.key)
        if (e.key === "w") {
            console.log(originalLatitude)
            originalLatitude += characterMovement
            myCircle.setLatLng([originalLatitude, originalLongitude])
        }
        if (e.key === "a") {
            originalLongitude -= characterMovement
            myCircle.setLatLng([originalLatitude, originalLongitude])
        }
        if (e.key === "s") {
            console.log(originalLatitude)
            originalLatitude -= characterMovement
            myCircle.setLatLng([originalLatitude, originalLongitude])
        }
        if (e.key === "d") {
            originalLongitude += characterMovement
            myCircle.setLatLng([originalLatitude, originalLongitude])
        }
    });



    // ------------- PRACTICE FILE ------------
    try {
        let response = await fetch('data/test2.json'); // asks for file
        let testData = await response.json(); // turns file into a readable array
        // console.log('works', testData)

        let testObject = {}

        testData.forEach(function (wtv) {
            let testName = wtv.name
            // console.log(testObject)
            if (!testObject[testName]) { // if the name is not a key yet it will create it with an empty array
                testObject[wtv.name] = []
            }
        })

        // new L.GeoJson(testData, {
        //     pointToLayer: function (feature, latlng) {
        //         // console.log('un lieu, un point:', feature.properties.Nom);
        //         return new L.CircleMarker(latlng);
        //     }
        // }).addTo(map);
    }

    catch (err) {
        console.error('error:', err) // in case fetch or json fails
    }


    // ------------- VILLERAY DATA ------------

    try {
        let response = await fetch('data/villeray_2026.json'); // asks for file
        let villerayData = await response.json(); // turns it into an array of 12657 buildings wow
        // console.log('villeray data works', villerayData[0].info.owners.main.name)
        // console.log(villerayData.length);
        // console.log(villerayData[0].unit); 

        let minUnits = 50 // minimum number of apt an owner must have to qualify
        let ownershipDict = {} // a dictionnary/object, empty for now, key will be owner name and value will be an array of the owner's buildings
        let finalOwnersArray = [] // an array also empty for now, will store the owners who qualify

        // 1 - GROUPING BUILDINGS BY OWNERS
        villerayData.forEach(function (logement) {
            // let NBlogements = logement.unit.NOMBRE_LOGEMENT;

            // using ? so there's no error if no owners, basically saying if there's an owner and a name 
            if (logement.info.owners?.main?.name) {

                let landlord = logement.info.owners.main.name // gets name

                // adds owners as value (array) and doesn't repeat
                // adds key as empty array but only the first time we see this landlord name
                if (!ownershipDict[landlord]) {
                    ownershipDict[landlord] = []
                }

                // fills previous array with buildings, we now have value and key 
                ownershipDict[landlord].push(logement)

            }

        }
        )

        // steps for understanding keys and values, not used in final project 
        let keys = Object.keys(ownershipDict)
        let firstKey = keys[0]
        // console.log(firstKey)
        let value = ownershipDict[firstKey]
        // console.log(value)
        // console.log(ownershipDict[Object.keys(ownershipDict)[0]]) // all together


        // 2- TURNING DICTIONNARY INTO ARRAY OF PAIRS, TO LOOP OVER IT
        // each pair = ["owner's name", [building1, building2, building3, ...]]
        let ownershipArray = Object.entries(ownershipDict) // turns object into array of pairs (now accessible by position [0,1,2,3...])
        // console.log(ownershipArray.length) // how many owners we have = 11492


        // 3- KEEPING ONLY OWNERS WITH ENOUGH APARTMENTS/LOGEMENTS
        ownershipArray.forEach(function (pair) {

            let totalLogements = 0; // declaring in the loop so it restarts at 0 for each proprio
            pair[1].forEach(function (building) {
                totalLogements += building.unit.NOMBRE_LOGEMENT || 0 // totalLogements is a temp variable that we add apartments to
            })

            // using the totalLogement temp variable to decide if the pair is kept, the pair is kept (pushed) and stored in the finalOwnersArray only if the total logements is greater than the minUnits 
            if (totalLogements >= minUnits) {
                finalOwnersArray.push([pair[0], pair[1], totalLogements]) // new array with 3 items pushed as one item 
                // console.log(pair[0], pair[1].length, totalLogements) // landlord name, number of buildings, total units
            }
        });

        console.log(finalOwnersArray.length) // how many owners in this array / owners who qualify for the game
        console.log(finalOwnersArray[0]) // first owner array
        console.log(finalOwnersArray[0][0]) // first owner array - name
        console.log(finalOwnersArray[0][1]) // first owner array - array of buildings
        console.log(finalOwnersArray[0][2])   // first owner array, - total units
        // console.log(villerayData.length); // all buildings in Villeray = 12657 


        // now we have a new array called finalOwnersArray
        //empty for now but we will use it to draw buildings on the map
        finalOwnersArray.forEach(function (pair) {

            // console.log(pair[0], pair[1].length) // owners + number of buildings owned

        })



        // // leftover loop, to be deleted
        // villerayData.forEach(function (logement) {
        //     // console.log(logement.lat);
        //     // console.log(logement.unit.NOMBRE_LOGEMENT)

        //     let radius = 3;
        //     let NBlogements = logement.unit.NOMBRE_LOGEMENT;


        // });


    }
    catch (err) {
        console.error(err)
    }


}

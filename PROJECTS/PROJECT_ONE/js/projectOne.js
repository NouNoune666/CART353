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

    // ------------- IMAGES ------------
    let buildingIcon = L.icon({
        iconUrl: "img/house.png",
        iconSize: [32, 32], // size
        iconAnchor: [16, 16] // anchor is what will be place on coordinates, here it is the center of the png

    })

    // creating this empty array to later store info about visited buildings
    let ownersMarkerArray = []

    // character was previously black dot // DELETED
    // let myCircle = new L.CircleMarker([originalLatitude, originalLongitude], {
    //     color: 'black',
    //     radius: characterRadius,
    // }).addTo(map)
    // character movement based on the keys pressed
    // window.addEventListener("keydown", function (e) {
    //     // console.log(e.key)
    //     if (e.key === "w") {
    //         console.log(originalLatitude)
    //         originalLatitude += characterMovement
    //         myCircle.setLatLng([originalLatitude, originalLongitude])
    //     }
    //     if (e.key === "a") {
    //         originalLongitude -= characterMovement
    //         myCircle.setLatLng([originalLatitude, originalLongitude])
    //     }
    //     if (e.key === "s") {
    //         console.log(originalLatitude)
    //         originalLatitude -= characterMovement
    //         myCircle.setLatLng([originalLatitude, originalLongitude])
    //     }
    //     if (e.key === "d") {
    //         originalLongitude += characterMovement
    //         myCircle.setLatLng([originalLatitude, originalLongitude])
    //     }
    // });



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

        // owners not to target (ex: coops, obnl, etc.)
        console.log(villerayData)

        // 1 - GROUPING BUILDINGS BY OWNERS
        villerayData.forEach(function (logement) {
            // let NBlogements = logement.unit.NOMBRE_LOGEMENT;

            // using ? so there's no error if no owners, basically saying if there's an owner and a name && buildings must have a logement which removes parking spots
            if (logement.info.owners?.main?.name && logement.unit.NOMBRE_LOGEMENT > 0) {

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

        // console.log(finalOwnersArray.length) // how many owners in this array / owners who qualify for the game
        // console.log(finalOwnersArray[0]) // first owner array
        // console.log(finalOwnersArray[0][0]) // first owner array - name
        // console.log(finalOwnersArray[0][1]) // first owner array - array of buildings
        // console.log(finalOwnersArray[0][2])  // first owner array, - total units
        // // console.log(villerayData.length); // all buildings in Villeray = 12657 

        // 4- PLACING HOUSE ICONS
        // now we have a new array called finalOwnersArray
        //empty for now but we will use it to draw buildings on the map
        finalOwnersArray.forEach(function (pair) {

            let placed = [] //empty list of addresses, will be used to not stack icons if many units in one building

            // adding a marker/icon to each of the buildings
            pair[1].forEach(function (building) {

                let coordskey = building.lat + "," + building.lng; // using lat and lng to check if more than one address in same building
                // console.log(coordskey)

                if (!placed.includes(coordskey)) { // this adds like a check, if coords is already there, it will skip over and won't make a new marker, 
                    placed.push(coordskey)
                    let marker = new L.Marker([building.lng, building.lat], {
                        icon: buildingIcon,
                        opacity: 1,
                    }).addTo(map)

                    ownersMarkerArray.push({ ownerName: pair[0], ownerBuildings: pair[1], marker: marker, visited: false })
                }

            })

        })

        console.log(finalOwnersArray.length)

        // 4- ADDING INFO AND TEXT INTO OWNERS DIV
        finalOwnersArray.forEach(function (x) {

            // total buildings owned by landlord
            let addsTotalOwned = x[1].length
            // console.log(addsTotalOwned)

            // total units owned by landlord
            let totalUnits = x[2]
            // console.log(totalUnits)

            // addresses of buildings owned by landlord
            let addsOwned = []
            x[1].forEach(function (buildings) {
                let building = buildings.info.identification.address
                let unitPerBuilding = buildings.unit.NOMBRE_LOGEMENT
                addsOwned.push(`<br>${building} (${unitPerBuilding} units)  `)
            })

            let name = ` <span class="boldText"> Landlord / Company name: </span>   ${x[0]}`;
            let buildingsOwned = `<span class="boldText"> <br>Buildings owned: </span> ${addsTotalOwned}`
            let unitsOwned = `<span class="boldText"> <br>Units owned: </span> ${totalUnits} `
            let addsUnits = `<span class="boldText"> <br>Adresses & units: </span> ${addsOwned.join("")} `//join("") insures no wierd automatic comma

            let infoDiv = document.createElement("div");
            infoDiv.classList.add("landlord");
            infoDiv.innerHTML = ` <p>${name} ${buildingsOwned} ${unitsOwned} ${addsUnits} </p> `;
            let ownersDiv = document.getElementById("owners")
            ownersDiv.appendChild(infoDiv)


        })


        // console.log(ownersMarkerArray.length) // how many buildings are on the map, went down when impleted the coordskey check
        // console.log(ownersMarkerArray[0].ownerBuildings[0].unit.NOMBRE_LOGEMENT) // test: first item with 3 labels
        // console.log(ownersMarkerArray[0].ownerName)



    }
    catch (err) {
        console.error(err)
    }


}

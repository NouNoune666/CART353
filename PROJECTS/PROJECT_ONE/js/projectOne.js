// runs the function only once the whole page has loaded
window.onload = go;

async function go() {

    // ------------- MAP SETUP ------------

    // my API key
    const key = '7vKeZnHekBMfDZnpSUkw';
    // my MapTiler map style URL
    const styleURL = 'https://api.maptiler.com/maps/01a14c50-96ac-7805-8ea9-dc914492797a/style.json?key=' + key;
    // creates the Leaflet map inside the div and centers it on Villeray #vivreVilleray
    const map = L.map(document.getElementById('map')).setView([45.547307, -73.618364], 16); // latitude, longitude, zoom
    // adds the MapTiler design on top of the Leaflet map
    const mtLayer = L.maptiler.maptilerLayer({
        apiKey: key,
        style: styleURL,
    }).addTo(map);


    let buildingsTracker = 0
    let ownersDefeated = 0


    // ------------- CHARACTER ------------
    // starting position and info of the character
    let originalLatitude = 45.54812686724733;
    let originalLongitude = -73.61843611951373;
    let characterRadius = 10;
    let characterMovement = 0.0001

    // ------------- IMAGES ------------
    let buildingIcon = L.icon({
        iconUrl: "img/house.png",
        iconSize: [32, 32], // size
        iconAnchor: [16, 16] // the anchor is what will be placed on the coordinates, here it is the center of the png
    })

    let unionizedIcon = L.icon({
        iconUrl: "img/smiley.png",
        iconSize: [32, 32], // size
        iconAnchor: [16, 16] // the anchor is what will be placed on the coordinates, here it is the center of the png
    })

    // creating this empty array to later store info about visited buildings
    let ownersMarkerArray = []

    // character was previously a black dot // DELETED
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
        let response = await fetch('data/test2.json'); // asks for the file
        let testData = await response.json(); // turns the file into a readable array
        // console.log('works', testData)

        let testObject = {}

        testData.forEach(function (wtv) {
            let testName = wtv.name
            // console.log(testObject)
            if (!testObject[testName]) { // if the name is not a key yet, it will create it with an empty array
                testObject[wtv.name] = []
            }
        })

    }

    catch (err) {
        console.error('error:', err) // in case fetch or json fails
    }


    // ------------- VILLERAY DATA ------------

    try {
        let response = await fetch('data/villeray_2026.json'); // asks for the file
        let villerayData = await response.json(); // turns it into an array of 12657 buildings, wow
        // console.log('villeray data works', villerayData[0].info.owners.main.name)
        // console.log(villerayData.length);
        // console.log(villerayData[0].unit); 

        let minUnits = 30 // minimum number of apartments an owner must have to qualify
        let ownershipDict = {} // a dictionary/object, empty for now, the key will be the owner name and the value will be an array of the owner's buildings
        let finalOwnersArray = [] // an array, also empty for now, that will store the owners who qualify



        // 1 - GROUPING BUILDINGS BY OWNERS
        villerayData.forEach(function (logement) {
            // let NBlogements = logement.unit.NOMBRE_LOGEMENT;


            // owners not to target
            let logSociaux = logement.info.identification.usage === "Logements sociaux et abordables" // logements sociaux
            let coops = logement.info.owners?.main?.name.includes("COOP") // coops
            let OBNL = logement.info.owners?.main?.name.includes("OBNL") // non-profit organizations (OBNLs)

            let hasName = logement.info.owners?.main?.name // owners with no name
            let hasUnits = logement.unit.NOMBRE_LOGEMENT > 0 // owners with no units, probably parking spots
            if (hasName && hasUnits && !logSociaux && !coops && !OBNL) {

                let landlord = logement.info.owners.main.name // gets the name

                // adds owners as value (array) and doesn't repeat
                // adds the key as an empty array, but only the first time we see this landlord name
                if (!ownershipDict[landlord]) {
                    ownershipDict[landlord] = []
                }

                // fills the previous array with buildings, we now have value and key
                ownershipDict[landlord].push(logement)
            }

        }
        )

        // steps for understanding keys and values, not used in the final project
        let keys = Object.keys(ownershipDict)
        let firstKey = keys[0]
        // console.log(firstKey)
        let value = ownershipDict[firstKey]
        // console.log(value)
        // console.log(ownershipDict[Object.keys(ownershipDict)[0]]) // all together


        // 2- TURNING DICTIONARY INTO ARRAY OF PAIRS, TO LOOP OVER IT
        // each pair = ["owner's name", [building1, building2, building3, ...]]
        let ownershipArray = Object.entries(ownershipDict) // turns the object into an array of pairs (now accessible by position [0,1,2,3...])
        // console.log(ownershipArray.length) // how many owners we have = 11492


        // 3- KEEPING ONLY OWNERS WITH ENOUGH APARTMENTS/LOGEMENTS
        ownershipArray.forEach(function (pair) {

            let totalLogements = 0; // declaring it in the loop so it restarts at 0 for each proprio
            pair[1].forEach(function (building) {
                totalLogements += building.unit.NOMBRE_LOGEMENT || 0 // totalLogements is a temp variable that we add apartments to
            })

            // using the totalLogements temp variable to decide if the pair is kept, the pair is kept (pushed) and stored in the finalOwnersArray only if the total logements is greater than the minUnits
            if (totalLogements >= minUnits) {
                finalOwnersArray.push([pair[0], pair[1], totalLogements]) // new array with 3 items, pushed as one item
                // console.log(pair[0], pair[1].length, totalLogements) // landlord name, number of buildings, total units
            }
        });



        // console.log(finalOwnersArray.length) // how many owners in this array / owners who qualify for the game
        // console.log(finalOwnersArray)
        // console.log(finalOwnersArray[0]) // first owner array
        // console.log(finalOwnersArray[0][0]) // first owner array - name
        // console.log(finalOwnersArray[0][1]) // first owner array - array of buildings
        // console.log(finalOwnersArray[0][2])  // first owner array - total units
        // // console.log(villerayData.length); // all buildings in Villeray = 12657 

        // 4- PLACING HOUSE ICONS
        // now we have a new array called finalOwnersArray
        // empty for now, but we will use it to draw buildings on the map
        finalOwnersArray.forEach(function (pair) {

            let placed = {} // empty object of addresses, will be used to not stack icons if there are many units in one building

            // adding a marker/icon to each of the buildings
            pair[1].forEach(function (building) {

                let coordskey = building.lat + "," + building.lng; // using lat and lng to check if there is more than one address in the same building
                // console.log(coordskey)

                // units in this entry
                let units = building.unit.NOMBRE_LOGEMENT

                if (!placed[coordskey]) { // this adds a check: if the coords are already there, it will skip over and won't make a new marker

                    let marker = new L.Marker([building.lng, building.lat], {
                        icon: buildingIcon,
                        opacity: 1,
                    }).addTo(map)

                    let markerObject = {
                        ownerName: pair[0],
                        address: building.info.identification.address.split(",")[0], // will delete the suite if there is one
                        units: units,
                        ownerBuildings: pair[1],
                        marker: marker,
                        unionized: false
                    }

                    // text for marker
                    let unionText = "" // changing text for unions
                    if (markerObject.unionized === false) {
                        // console.log("not yet")
                        unionText = "not yet :/"
                    }

                    let landlordName = `<span class=boldText> Landlord: </span> ${markerObject.ownerName}`;
                    let address = `<span class=boldText> Address: </span> ${markerObject.address}`
                    let buildingUnits = `<span class=boldText> Units: </span> ${markerObject.units}`
                    let unionized = `<span class=boldText> Unionized: </span> <span class=unionYN> ${unionText} </span> `;

                    let popupContent = document.createElement("div")
                    popupContent.innerHTML = `<p>${landlordName} <br> ${address} <br>${buildingUnits} <br>  ${unionized}  </p> <button type="button" class="unionButton"> Unionize! </button> `

                    let unionButton = popupContent.querySelector(".unionButton")
                    let changingText = popupContent.querySelector(".unionYN")
                    // console.log(changingText)

                    unionButton.addEventListener("click", () => {
                        console.log("clicked")
                        unionButton.disabled = true
                        markerObject.marker.setIcon(unionizedIcon)
                        markerObject.marker.closePopup()
                        markerObject.marker.setZIndexOffset(-100)
                        markerObject.marker.bindTooltip("Unionized!")
                        markerObject.unionized = true
                        unionText = "yes :)"
                        changingText.textContent = unionText
                        tracking()
                        pair[4] += 1
                        pair[5].textContent = pair[4] + "/" + pair[3]
                        if (pair[4] === pair[3]) {
                            pair[5].textContent = "fully unionized!"
                            ownersDefeated += 1
                            ownersTitle.innerHTML = "Landlords to defeat: " + ownersDefeated + "/" + totalOwnersToDefeat
                            pair[5].closest(".landlord").classList.add("defeated")
                        }
                    })

                    // adding all that info to the popup
                    markerObject.marker.bindPopup(popupContent)



                    placed[coordskey] = markerObject // will be stored by position so we can find it again
                    ownersMarkerArray.push(markerObject)

                } else {
                    // if there's another entry at the same position, it will add its apartments to the existing markerObject
                    placed[coordskey].units += units
                }

            })
            pair[3] = Object.keys(placed).length // number of real buildings, now saved as the 4th item of the owner

            pair[4] = 0 // number of unionized buildings for this owner


        })


        console.log(ownersMarkerArray.length)
        // console.log(ownersMarkerArray[0])
        // console.log(finalOwnersArray[0][2])



        // adds the total owners to defeat to the side div
        let ownersTitle = document.querySelector("#ownersTitle");
        console.log(ownersTitle)
        let totalOwnersToDefeat = `${finalOwnersArray.length}`
        console.log(totalOwnersToDefeat)
        ownersTitle.innerHTML += "0/" + totalOwnersToDefeat



        // adds the total buildings to defeat to the side div
        let totalB = ownersMarkerArray.length
        let totalDivB = document.createElement("div");
        totalDivB.classList.add("totalB");
        totalDivB.innerHTML = ` <p> ${0}  / ${totalB}  </p> `;
        let ownersDivB = document.getElementById("owners")
        ownersDivB.appendChild(totalDivB)


        function tracking() {
            buildingsTracker += 1
            console.log(buildingsTracker)
            // console.log(totalBuildingsToDefeat)
            totalDivB.innerHTML = ` <p> ${buildingsTracker} / ${totalB}  </p> `
            if (buildingsTracker === totalB) {
                let instructions = document.getElementById("instructions")
                instructions.innerHTML = " <h2> You Won! </2> <p> Every landlord is defeated. Un toit pour toustes! </p>"

            }
        }


        // 4- ADDING INFO AND TEXT INTO OWNERS DIV
        finalOwnersArray.forEach(function (pair) {

            // total buildings owned by landlord
            let addsTotalOwned = pair[3]
            // console.log(addsTotalOwned)

            // total units owned by landlord
            let totalUnits = pair[2]
            // console.log(totalUnits)

            // addresses of buildings owned by landlord
            let addsOwned = []
            pair[1].forEach(function (buildings) {
                let building = buildings.info.identification.address
                let unitPerBuilding = buildings.unit.NOMBRE_LOGEMENT
                addsOwned.push(`<br>${building} (${unitPerBuilding} units)  `)
            })


            let unionized = `<span class="boldText"> Unionized: </span> <span class="unionStatus"> 0/${pair[3]} </span><br>`
            let name = ` <span class="boldText"> Landlord / Company name: </span>   ${pair[0]}`;
            let buildingsOwned = `<span class="boldText"> <br>Buildings owned: </span> ${addsTotalOwned}`
            let unitsOwned = `<span class="boldText"> <br>Units owned: </span> ${totalUnits} `
            let addsUnits = `<span class="boldText"> <br>Addresses & units: </span> ${addsOwned.join("")} ` // join("") ensures no weird automatic comma

            let infoDiv = document.createElement("div");
            infoDiv.classList.add("landlord");
            infoDiv.innerHTML = ` <p> ${unionized} ${name} ${buildingsOwned} ${unitsOwned} ${addsUnits} </p> `;
            pair[5] = infoDiv.querySelector(".unionStatus") // status of this owner
            let ownersDiv = document.getElementById("owners")
            ownersDiv.appendChild(infoDiv)

        })

        // console.log(ownersMarkerArray.length) // how many buildings are on the map, went down when implementing the coordskey check
        // console.log(ownersMarkerArray[0].ownerBuildings[0].unit.NOMBRE_LOGEMENT) // test: first item with 3 labels
        // console.log(ownersMarkerArray[0].ownerName)

    }
    catch (err) {
        console.error(err)
    }



}
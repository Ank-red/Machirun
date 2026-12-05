var wms_layers = [];

var lyr_QGISBasemap_0 = new ol.layer.Image({
        opacity: 1,
        
    title: 'QGISBasemap<br />' ,
        
        
        source: new ol.source.ImageStatic({
            url: "./layers/QGISBasemap_0.png",
            attributions: ' ',
            projection: 'EPSG:3857',
            alwaysInRange: true,
            imageExtent: [0.000000, -7016.000000, 4961.000000, 0.000000]
        })
    });
var lyr_QGISBaseNamemap_modified_1 = new ol.layer.Image({
        opacity: 1,
        
    title: 'QGISBaseNamemap_modified<br />' ,
        
        
        source: new ol.source.ImageStatic({
            url: "./layers/QGISBaseNamemap_modified_1.png",
            attributions: ' ',
            projection: 'EPSG:3857',
            alwaysInRange: true,
            imageExtent: [0.673935, -7015.646123, 4961.158690, -0.374798]
        })
    });
var format_BusStopBlue_2 = new ol.format.GeoJSON();
var features_BusStopBlue_2 = format_BusStopBlue_2.readFeatures(json_BusStopBlue_2, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_BusStopBlue_2 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_BusStopBlue_2.addFeatures(features_BusStopBlue_2);
var lyr_BusStopBlue_2 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_BusStopBlue_2, 
                style: style_BusStopBlue_2,
                popuplayertitle: 'BusStopBlue',
                interactive: true,
                title: '<img src="styles/legend/BusStopBlue_2.png" /> BusStopBlue'
            });
var lyr_QGISBlueRoute_modified_3 = new ol.layer.Image({
        opacity: 1,
        
    title: 'QGISBlueRoute_modified<br />' ,
        
        
        source: new ol.source.ImageStatic({
            url: "./layers/QGISBlueRoute_modified_3.png",
            attributions: ' ',
            projection: 'EPSG:3857',
            alwaysInRange: true,
            imageExtent: [0.643270, -7017.292011, 4959.260240, -2.421195]
        })
    });
var format_BusStopRed_4 = new ol.format.GeoJSON();
var features_BusStopRed_4 = format_BusStopRed_4.readFeatures(json_BusStopRed_4, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_BusStopRed_4 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_BusStopRed_4.addFeatures(features_BusStopRed_4);
var lyr_BusStopRed_4 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_BusStopRed_4, 
                style: style_BusStopRed_4,
                popuplayertitle: 'BusStopRed',
                interactive: true,
                title: '<img src="styles/legend/BusStopRed_4.png" /> BusStopRed'
            });
var lyr_QGISRedRoute_modified_5 = new ol.layer.Image({
        opacity: 1,
        
    title: 'QGISRedRoute_modified<br />' ,
        
        
        source: new ol.source.ImageStatic({
            url: "./layers/QGISRedRoute_modified_5.png",
            attributions: ' ',
            projection: 'EPSG:3857',
            alwaysInRange: true,
            imageExtent: [0.487712, -7016.624025, 4961.737582, -2.323445]
        })
    });
var format_MachibayashiHelicopter_6 = new ol.format.GeoJSON();
var features_MachibayashiHelicopter_6 = format_MachibayashiHelicopter_6.readFeatures(json_MachibayashiHelicopter_6, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_MachibayashiHelicopter_6 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_MachibayashiHelicopter_6.addFeatures(features_MachibayashiHelicopter_6);
var lyr_MachibayashiHelicopter_6 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_MachibayashiHelicopter_6, 
                style: style_MachibayashiHelicopter_6,
                popuplayertitle: 'MachibayashiHelicopter',
                interactive: true,
                title: '<img src="styles/legend/MachibayashiHelicopter_6.png" /> MachibayashiHelicopter'
            });
var format_MachibayashiCityPostTelecom_7 = new ol.format.GeoJSON();
var features_MachibayashiCityPostTelecom_7 = format_MachibayashiCityPostTelecom_7.readFeatures(json_MachibayashiCityPostTelecom_7, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_MachibayashiCityPostTelecom_7 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_MachibayashiCityPostTelecom_7.addFeatures(features_MachibayashiCityPostTelecom_7);
var lyr_MachibayashiCityPostTelecom_7 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_MachibayashiCityPostTelecom_7, 
                style: style_MachibayashiCityPostTelecom_7,
                popuplayertitle: 'MachibayashiCityPostTelecom',
                interactive: true,
                title: '<img src="styles/legend/MachibayashiCityPostTelecom_7.png" /> MachibayashiCityPostTelecom'
            });
var format_MachibayashiCityJuniorHighSchools_8 = new ol.format.GeoJSON();
var features_MachibayashiCityJuniorHighSchools_8 = format_MachibayashiCityJuniorHighSchools_8.readFeatures(json_MachibayashiCityJuniorHighSchools_8, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_MachibayashiCityJuniorHighSchools_8 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_MachibayashiCityJuniorHighSchools_8.addFeatures(features_MachibayashiCityJuniorHighSchools_8);
var lyr_MachibayashiCityJuniorHighSchools_8 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_MachibayashiCityJuniorHighSchools_8, 
                style: style_MachibayashiCityJuniorHighSchools_8,
                popuplayertitle: 'MachibayashiCityJuniorHighSchools',
                interactive: true,
                title: '<img src="styles/legend/MachibayashiCityJuniorHighSchools_8.png" /> MachibayashiCityJuniorHighSchools'
            });
var format_MachibayashiCityHall_9 = new ol.format.GeoJSON();
var features_MachibayashiCityHall_9 = format_MachibayashiCityHall_9.readFeatures(json_MachibayashiCityHall_9, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_MachibayashiCityHall_9 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_MachibayashiCityHall_9.addFeatures(features_MachibayashiCityHall_9);
var lyr_MachibayashiCityHall_9 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_MachibayashiCityHall_9, 
                style: style_MachibayashiCityHall_9,
                popuplayertitle: 'MachibayashiCityHall',
                interactive: true,
                title: '<img src="styles/legend/MachibayashiCityHall_9.png" /> MachibayashiCityHall'
            });
var format_MachibayashiCityHospitals_10 = new ol.format.GeoJSON();
var features_MachibayashiCityHospitals_10 = format_MachibayashiCityHospitals_10.readFeatures(json_MachibayashiCityHospitals_10, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_MachibayashiCityHospitals_10 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_MachibayashiCityHospitals_10.addFeatures(features_MachibayashiCityHospitals_10);
var lyr_MachibayashiCityHospitals_10 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_MachibayashiCityHospitals_10, 
                style: style_MachibayashiCityHospitals_10,
                popuplayertitle: 'MachibayashiCityHospitals',
                interactive: true,
                title: '<img src="styles/legend/MachibayashiCityHospitals_10.png" /> MachibayashiCityHospitals'
            });
var format_MachibayashiCityElementarySchools_11 = new ol.format.GeoJSON();
var features_MachibayashiCityElementarySchools_11 = format_MachibayashiCityElementarySchools_11.readFeatures(json_MachibayashiCityElementarySchools_11, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_MachibayashiCityElementarySchools_11 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_MachibayashiCityElementarySchools_11.addFeatures(features_MachibayashiCityElementarySchools_11);
var lyr_MachibayashiCityElementarySchools_11 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_MachibayashiCityElementarySchools_11, 
                style: style_MachibayashiCityElementarySchools_11,
                popuplayertitle: 'MachibayashiCityElementarySchools',
                interactive: true,
                title: '<img src="styles/legend/MachibayashiCityElementarySchools_11.png" /> MachibayashiCityElementarySchools'
            });
var format_MachibayashiCityBusDepots_12 = new ol.format.GeoJSON();
var features_MachibayashiCityBusDepots_12 = format_MachibayashiCityBusDepots_12.readFeatures(json_MachibayashiCityBusDepots_12, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_MachibayashiCityBusDepots_12 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_MachibayashiCityBusDepots_12.addFeatures(features_MachibayashiCityBusDepots_12);
var lyr_MachibayashiCityBusDepots_12 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_MachibayashiCityBusDepots_12, 
                style: style_MachibayashiCityBusDepots_12,
                popuplayertitle: 'MachibayashiCityBusDepots',
                interactive: true,
                title: '<img src="styles/legend/MachibayashiCityBusDepots_12.png" /> MachibayashiCityBusDepots'
            });
var format_MachibayashiAreaFireDepartment_13 = new ol.format.GeoJSON();
var features_MachibayashiAreaFireDepartment_13 = format_MachibayashiAreaFireDepartment_13.readFeatures(json_MachibayashiAreaFireDepartment_13, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_MachibayashiAreaFireDepartment_13 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_MachibayashiAreaFireDepartment_13.addFeatures(features_MachibayashiAreaFireDepartment_13);
var lyr_MachibayashiAreaFireDepartment_13 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_MachibayashiAreaFireDepartment_13, 
                style: style_MachibayashiAreaFireDepartment_13,
                popuplayertitle: 'MachibayashiAreaFireDepartment',
                interactive: true,
                title: '<img src="styles/legend/MachibayashiAreaFireDepartment_13.png" /> MachibayashiAreaFireDepartment'
            });
var format_KyobaraPrefHighSchools_14 = new ol.format.GeoJSON();
var features_KyobaraPrefHighSchools_14 = format_KyobaraPrefHighSchools_14.readFeatures(json_KyobaraPrefHighSchools_14, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_KyobaraPrefHighSchools_14 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_KyobaraPrefHighSchools_14.addFeatures(features_KyobaraPrefHighSchools_14);
var lyr_KyobaraPrefHighSchools_14 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_KyobaraPrefHighSchools_14, 
                style: style_KyobaraPrefHighSchools_14,
                popuplayertitle: 'KyobaraPrefHighSchools',
                interactive: true,
                title: '<img src="styles/legend/KyobaraPrefHighSchools_14.png" /> KyobaraPrefHighSchools'
            });
var format_KyobaraPolice_15 = new ol.format.GeoJSON();
var features_KyobaraPolice_15 = format_KyobaraPolice_15.readFeatures(json_KyobaraPolice_15, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_KyobaraPolice_15 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_KyobaraPolice_15.addFeatures(features_KyobaraPolice_15);
var lyr_KyobaraPolice_15 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_KyobaraPolice_15, 
                style: style_KyobaraPolice_15,
                popuplayertitle: 'KyobaraPolice',
                interactive: true,
                title: '<img src="styles/legend/KyobaraPolice_15.png" /> KyobaraPolice'
            });
var format_KyobaraJinjacho_16 = new ol.format.GeoJSON();
var features_KyobaraJinjacho_16 = format_KyobaraJinjacho_16.readFeatures(json_KyobaraJinjacho_16, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_KyobaraJinjacho_16 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_KyobaraJinjacho_16.addFeatures(features_KyobaraJinjacho_16);
var lyr_KyobaraJinjacho_16 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_KyobaraJinjacho_16, 
                style: style_KyobaraJinjacho_16,
                popuplayertitle: 'KyobaraJinjacho',
                interactive: true,
                title: '<img src="styles/legend/KyobaraJinjacho_16.png" /> KyobaraJinjacho'
            });
var format_TourSpots_17 = new ol.format.GeoJSON();
var features_TourSpots_17 = format_TourSpots_17.readFeatures(json_TourSpots_17, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_TourSpots_17 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_TourSpots_17.addFeatures(features_TourSpots_17);
var lyr_TourSpots_17 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_TourSpots_17, 
                style: style_TourSpots_17,
                popuplayertitle: 'TourSpots',
                interactive: true,
                title: '<img src="styles/legend/TourSpots_17.png" /> TourSpots'
            });
var format_StoreUmekoshiHomeCentre_18 = new ol.format.GeoJSON();
var features_StoreUmekoshiHomeCentre_18 = format_StoreUmekoshiHomeCentre_18.readFeatures(json_StoreUmekoshiHomeCentre_18, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_StoreUmekoshiHomeCentre_18 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_StoreUmekoshiHomeCentre_18.addFeatures(features_StoreUmekoshiHomeCentre_18);
var lyr_StoreUmekoshiHomeCentre_18 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_StoreUmekoshiHomeCentre_18, 
                style: style_StoreUmekoshiHomeCentre_18,
                popuplayertitle: 'StoreUmekoshiHomeCentre',
                interactive: true,
                title: '<img src="styles/legend/StoreUmekoshiHomeCentre_18.png" /> StoreUmekoshiHomeCentre'
            });
var format_StoreTaishoOil_19 = new ol.format.GeoJSON();
var features_StoreTaishoOil_19 = format_StoreTaishoOil_19.readFeatures(json_StoreTaishoOil_19, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_StoreTaishoOil_19 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_StoreTaishoOil_19.addFeatures(features_StoreTaishoOil_19);
var lyr_StoreTaishoOil_19 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_StoreTaishoOil_19, 
                style: style_StoreTaishoOil_19,
                popuplayertitle: 'StoreTaishoOil',
                interactive: true,
                title: '<img src="styles/legend/StoreTaishoOil_19.png" /> StoreTaishoOil'
            });
var format_StoreSuperMarketHinode_20 = new ol.format.GeoJSON();
var features_StoreSuperMarketHinode_20 = format_StoreSuperMarketHinode_20.readFeatures(json_StoreSuperMarketHinode_20, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_StoreSuperMarketHinode_20 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_StoreSuperMarketHinode_20.addFeatures(features_StoreSuperMarketHinode_20);
var lyr_StoreSuperMarketHinode_20 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_StoreSuperMarketHinode_20, 
                style: style_StoreSuperMarketHinode_20,
                popuplayertitle: 'StoreSuperMarketHinode',
                interactive: true,
                title: '<img src="styles/legend/StoreSuperMarketHinode_20.png" /> StoreSuperMarketHinode'
            });
var format_StoreSixTen_21 = new ol.format.GeoJSON();
var features_StoreSixTen_21 = format_StoreSixTen_21.readFeatures(json_StoreSixTen_21, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_StoreSixTen_21 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_StoreSixTen_21.addFeatures(features_StoreSixTen_21);
var lyr_StoreSixTen_21 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_StoreSixTen_21, 
                style: style_StoreSixTen_21,
                popuplayertitle: 'StoreSixTen',
                interactive: true,
                title: '<img src="styles/legend/StoreSixTen_21.png" /> StoreSixTen'
            });
var format_StoreObaraDrugStore_22 = new ol.format.GeoJSON();
var features_StoreObaraDrugStore_22 = format_StoreObaraDrugStore_22.readFeatures(json_StoreObaraDrugStore_22, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_StoreObaraDrugStore_22 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_StoreObaraDrugStore_22.addFeatures(features_StoreObaraDrugStore_22);
var lyr_StoreObaraDrugStore_22 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_StoreObaraDrugStore_22, 
                style: style_StoreObaraDrugStore_22,
                popuplayertitle: 'StoreObaraDrugStore',
                interactive: true,
                title: '<img src="styles/legend/StoreObaraDrugStore_22.png" /> StoreObaraDrugStore'
            });
var format_StoreNaokaneDenki_23 = new ol.format.GeoJSON();
var features_StoreNaokaneDenki_23 = format_StoreNaokaneDenki_23.readFeatures(json_StoreNaokaneDenki_23, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_StoreNaokaneDenki_23 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_StoreNaokaneDenki_23.addFeatures(features_StoreNaokaneDenki_23);
var lyr_StoreNaokaneDenki_23 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_StoreNaokaneDenki_23, 
                style: style_StoreNaokaneDenki_23,
                popuplayertitle: 'StoreNaokaneDenki',
                interactive: true,
                title: '<img src="styles/legend/StoreNaokaneDenki_23.png" /> StoreNaokaneDenki'
            });
var format_StoreKanakaneShokudo_24 = new ol.format.GeoJSON();
var features_StoreKanakaneShokudo_24 = format_StoreKanakaneShokudo_24.readFeatures(json_StoreKanakaneShokudo_24, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_StoreKanakaneShokudo_24 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_StoreKanakaneShokudo_24.addFeatures(features_StoreKanakaneShokudo_24);
var lyr_StoreKanakaneShokudo_24 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_StoreKanakaneShokudo_24, 
                style: style_StoreKanakaneShokudo_24,
                popuplayertitle: 'StoreKanakaneShokudo',
                interactive: true,
                title: '<img src="styles/legend/StoreKanakaneShokudo_24.png" /> StoreKanakaneShokudo'
            });
var format_StoreHotBurger_25 = new ol.format.GeoJSON();
var features_StoreHotBurger_25 = format_StoreHotBurger_25.readFeatures(json_StoreHotBurger_25, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_StoreHotBurger_25 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_StoreHotBurger_25.addFeatures(features_StoreHotBurger_25);
var lyr_StoreHotBurger_25 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_StoreHotBurger_25, 
                style: style_StoreHotBurger_25,
                popuplayertitle: 'StoreHotBurger',
                interactive: true,
                title: '<img src="styles/legend/StoreHotBurger_25.png" /> StoreHotBurger'
            });
var format_StoreGS_26 = new ol.format.GeoJSON();
var features_StoreGS_26 = format_StoreGS_26.readFeatures(json_StoreGS_26, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_StoreGS_26 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_StoreGS_26.addFeatures(features_StoreGS_26);
var lyr_StoreGS_26 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_StoreGS_26, 
                style: style_StoreGS_26,
                popuplayertitle: 'StoreGS',
                interactive: true,
                title: '<img src="styles/legend/StoreGS_26.png" /> StoreGS'
            });
var format_StoreDreamMart_27 = new ol.format.GeoJSON();
var features_StoreDreamMart_27 = format_StoreDreamMart_27.readFeatures(json_StoreDreamMart_27, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_StoreDreamMart_27 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_StoreDreamMart_27.addFeatures(features_StoreDreamMart_27);
var lyr_StoreDreamMart_27 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_StoreDreamMart_27, 
                style: style_StoreDreamMart_27,
                popuplayertitle: 'StoreDreamMart',
                interactive: true,
                title: '<img src="styles/legend/StoreDreamMart_27.png" /> StoreDreamMart'
            });
var format_StoreConvenienceStoreThreeSoon_28 = new ol.format.GeoJSON();
var features_StoreConvenienceStoreThreeSoon_28 = format_StoreConvenienceStoreThreeSoon_28.readFeatures(json_StoreConvenienceStoreThreeSoon_28, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_StoreConvenienceStoreThreeSoon_28 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_StoreConvenienceStoreThreeSoon_28.addFeatures(features_StoreConvenienceStoreThreeSoon_28);
var lyr_StoreConvenienceStoreThreeSoon_28 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_StoreConvenienceStoreThreeSoon_28, 
                style: style_StoreConvenienceStoreThreeSoon_28,
                popuplayertitle: 'StoreConvenienceStoreThreeSoon',
                interactive: true,
                title: '<img src="styles/legend/StoreConvenienceStoreThreeSoon_28.png" /> StoreConvenienceStoreThreeSoon'
            });
var format_StoreCafeSato_29 = new ol.format.GeoJSON();
var features_StoreCafeSato_29 = format_StoreCafeSato_29.readFeatures(json_StoreCafeSato_29, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_StoreCafeSato_29 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_StoreCafeSato_29.addFeatures(features_StoreCafeSato_29);
var lyr_StoreCafeSato_29 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_StoreCafeSato_29, 
                style: style_StoreCafeSato_29,
                popuplayertitle: 'StoreCafeSato',
                interactive: true,
                title: '<img src="styles/legend/StoreCafeSato_29.png" /> StoreCafeSato'
            });
var format_StoreBBurger_30 = new ol.format.GeoJSON();
var features_StoreBBurger_30 = format_StoreBBurger_30.readFeatures(json_StoreBBurger_30, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_StoreBBurger_30 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_StoreBBurger_30.addFeatures(features_StoreBBurger_30);
var lyr_StoreBBurger_30 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_StoreBBurger_30, 
                style: style_StoreBBurger_30,
                popuplayertitle: 'StoreBBurger',
                interactive: true,
                title: '<img src="styles/legend/StoreBBurger_30.png" /> StoreBBurger'
            });

lyr_QGISBasemap_0.setVisible(true);lyr_QGISBaseNamemap_modified_1.setVisible(true);lyr_BusStopBlue_2.setVisible(false);lyr_QGISBlueRoute_modified_3.setVisible(false);lyr_BusStopRed_4.setVisible(false);lyr_QGISRedRoute_modified_5.setVisible(false);lyr_MachibayashiHelicopter_6.setVisible(false);lyr_MachibayashiCityPostTelecom_7.setVisible(false);lyr_MachibayashiCityJuniorHighSchools_8.setVisible(false);lyr_MachibayashiCityHall_9.setVisible(false);lyr_MachibayashiCityHospitals_10.setVisible(false);lyr_MachibayashiCityElementarySchools_11.setVisible(false);lyr_MachibayashiCityBusDepots_12.setVisible(false);lyr_MachibayashiAreaFireDepartment_13.setVisible(false);lyr_KyobaraPrefHighSchools_14.setVisible(false);lyr_KyobaraPolice_15.setVisible(false);lyr_KyobaraJinjacho_16.setVisible(false);lyr_TourSpots_17.setVisible(false);lyr_StoreUmekoshiHomeCentre_18.setVisible(false);lyr_StoreTaishoOil_19.setVisible(false);lyr_StoreSuperMarketHinode_20.setVisible(false);lyr_StoreSixTen_21.setVisible(false);lyr_StoreObaraDrugStore_22.setVisible(false);lyr_StoreNaokaneDenki_23.setVisible(false);lyr_StoreKanakaneShokudo_24.setVisible(false);lyr_StoreHotBurger_25.setVisible(false);lyr_StoreGS_26.setVisible(false);lyr_StoreDreamMart_27.setVisible(false);lyr_StoreConvenienceStoreThreeSoon_28.setVisible(false);lyr_StoreCafeSato_29.setVisible(false);lyr_StoreBBurger_30.setVisible(false);
var layersList = [lyr_QGISBasemap_0,lyr_QGISBaseNamemap_modified_1,lyr_BusStopBlue_2,lyr_QGISBlueRoute_modified_3,lyr_BusStopRed_4,lyr_QGISRedRoute_modified_5,lyr_MachibayashiHelicopter_6,lyr_MachibayashiCityPostTelecom_7,lyr_MachibayashiCityJuniorHighSchools_8,lyr_MachibayashiCityHall_9,lyr_MachibayashiCityHospitals_10,lyr_MachibayashiCityElementarySchools_11,lyr_MachibayashiCityBusDepots_12,lyr_MachibayashiAreaFireDepartment_13,lyr_KyobaraPrefHighSchools_14,lyr_KyobaraPolice_15,lyr_KyobaraJinjacho_16,lyr_TourSpots_17,lyr_StoreUmekoshiHomeCentre_18,lyr_StoreTaishoOil_19,lyr_StoreSuperMarketHinode_20,lyr_StoreSixTen_21,lyr_StoreObaraDrugStore_22,lyr_StoreNaokaneDenki_23,lyr_StoreKanakaneShokudo_24,lyr_StoreHotBurger_25,lyr_StoreGS_26,lyr_StoreDreamMart_27,lyr_StoreConvenienceStoreThreeSoon_28,lyr_StoreCafeSato_29,lyr_StoreBBurger_30];
lyr_BusStopBlue_2.set('fieldAliases', {'fid': 'fid', 'BusStopName': 'BusStopName', 'BusStopNo': 'BusStopNo', });
lyr_BusStopRed_4.set('fieldAliases', {'fid': 'fid', 'BusStopName': 'BusStopName', 'BusStopNo': 'BusStopNo', });
lyr_MachibayashiHelicopter_6.set('fieldAliases', {'fid': 'fid', 'Name': 'Name', 'Type': 'Type', 'VehicleLocated': 'VehicleLocated', 'HelipadCounts': 'HelipadCounts', });
lyr_MachibayashiCityPostTelecom_7.set('fieldAliases', {'fid': 'fid', 'PostOfficeName': 'PostOfficeName', 'PostOfficeType': 'PostOfficeType', 'VehicleLocated': 'VehicleLocated', });
lyr_MachibayashiCityJuniorHighSchools_8.set('fieldAliases', {'fid': 'fid', 'SchoolName': 'SchoolName', });
lyr_MachibayashiCityHall_9.set('fieldAliases', {'fid': 'fid', 'CityHall': 'CityHall', 'VehicleLocated': 'VehicleLocated', });
lyr_MachibayashiCityHospitals_10.set('fieldAliases', {'fid': 'fid', 'HospitalName': 'HospitalName', });
lyr_MachibayashiCityElementarySchools_11.set('fieldAliases', {'fid': 'fid', 'SchoolName': 'SchoolName', });
lyr_MachibayashiCityBusDepots_12.set('fieldAliases', {'fid': 'fid', 'BusDepotName': 'BusDepotName', 'VehiclesLocated': 'VehiclesLocated', });
lyr_MachibayashiAreaFireDepartment_13.set('fieldAliases', {'fid': 'fid', 'FireStationName': 'FireStationName', });
lyr_KyobaraPrefHighSchools_14.set('fieldAliases', {'fid': 'fid', 'SchoolName': 'SchoolName', });
lyr_KyobaraPolice_15.set('fieldAliases', {'fid': 'fid', 'PoliceStationName': 'PoliceStationName', 'PoliceStationType': 'PoliceStationType', 'PCLocated': 'PCLocated', });
lyr_KyobaraJinjacho_16.set('fieldAliases', {'fid': 'fid', 'JinjaName': 'JinjaName', });
lyr_TourSpots_17.set('fieldAliases', {'fid': 'fid', 'SpotName': 'SpotName', 'Type': 'Type', 'Explanation': 'Explanation', });
lyr_StoreUmekoshiHomeCentre_18.set('fieldAliases', {'fid': 'fid', 'StoreName': 'StoreName', });
lyr_StoreTaishoOil_19.set('fieldAliases', {'fid': 'fid', 'StoreName': 'StoreName', });
lyr_StoreSuperMarketHinode_20.set('fieldAliases', {'fid': 'fid', 'StoreName': 'StoreName', });
lyr_StoreSixTen_21.set('fieldAliases', {'fid': 'fid', 'StoreName': 'StoreName', });
lyr_StoreObaraDrugStore_22.set('fieldAliases', {'fid': 'fid', 'StoreName': 'StoreName', });
lyr_StoreNaokaneDenki_23.set('fieldAliases', {'fid': 'fid', 'StoreName': 'StoreName', });
lyr_StoreKanakaneShokudo_24.set('fieldAliases', {'fid': 'fid', 'StoreName': 'StoreName', });
lyr_StoreHotBurger_25.set('fieldAliases', {'fid': 'fid', 'StoreName': 'StoreName', });
lyr_StoreGS_26.set('fieldAliases', {'fid': 'fid', 'StoreName': 'StoreName', });
lyr_StoreDreamMart_27.set('fieldAliases', {'fid': 'fid', 'StoreName': 'StoreName', 'Shop': 'Shop', });
lyr_StoreConvenienceStoreThreeSoon_28.set('fieldAliases', {'fid': 'fid', 'StoreName': 'StoreName', });
lyr_StoreCafeSato_29.set('fieldAliases', {'fid': 'fid', 'StoreName': 'StoreName', });
lyr_StoreBBurger_30.set('fieldAliases', {'fid': 'fid', 'StoreName': 'StoreName', });
lyr_BusStopBlue_2.set('fieldImages', {'fid': 'TextEdit', 'BusStopName': 'TextEdit', 'BusStopNo': 'TextEdit', });
lyr_BusStopRed_4.set('fieldImages', {'fid': 'TextEdit', 'BusStopName': 'TextEdit', 'BusStopNo': 'TextEdit', });
lyr_MachibayashiHelicopter_6.set('fieldImages', {'fid': '', 'Name': '', 'Type': '', 'VehicleLocated': '', 'HelipadCounts': '', });
lyr_MachibayashiCityPostTelecom_7.set('fieldImages', {'fid': 'TextEdit', 'PostOfficeName': 'TextEdit', 'PostOfficeType': 'TextEdit', 'VehicleLocated': 'TextEdit', });
lyr_MachibayashiCityJuniorHighSchools_8.set('fieldImages', {'fid': '', 'SchoolName': '', });
lyr_MachibayashiCityHall_9.set('fieldImages', {'fid': '', 'CityHall': '', 'VehicleLocated': '', });
lyr_MachibayashiCityHospitals_10.set('fieldImages', {'fid': '', 'HospitalName': '', });
lyr_MachibayashiCityElementarySchools_11.set('fieldImages', {'fid': 'TextEdit', 'SchoolName': 'TextEdit', });
lyr_MachibayashiCityBusDepots_12.set('fieldImages', {'fid': '', 'BusDepotName': '', 'VehiclesLocated': '', });
lyr_MachibayashiAreaFireDepartment_13.set('fieldImages', {'fid': '', 'FireStationName': '', });
lyr_KyobaraPrefHighSchools_14.set('fieldImages', {'fid': '', 'SchoolName': '', });
lyr_KyobaraPolice_15.set('fieldImages', {'fid': '', 'PoliceStationName': '', 'PoliceStationType': '', 'PCLocated': '', });
lyr_KyobaraJinjacho_16.set('fieldImages', {'fid': '', 'JinjaName': '', });
lyr_TourSpots_17.set('fieldImages', {'fid': '', 'SpotName': '', 'Type': '', 'Explanation': '', });
lyr_StoreUmekoshiHomeCentre_18.set('fieldImages', {'fid': '', 'StoreName': '', });
lyr_StoreTaishoOil_19.set('fieldImages', {'fid': '', 'StoreName': '', });
lyr_StoreSuperMarketHinode_20.set('fieldImages', {'fid': '', 'StoreName': '', });
lyr_StoreSixTen_21.set('fieldImages', {'fid': '', 'StoreName': '', });
lyr_StoreObaraDrugStore_22.set('fieldImages', {'fid': '', 'StoreName': '', });
lyr_StoreNaokaneDenki_23.set('fieldImages', {'fid': '', 'StoreName': '', });
lyr_StoreKanakaneShokudo_24.set('fieldImages', {'fid': '', 'StoreName': '', });
lyr_StoreHotBurger_25.set('fieldImages', {'fid': '', 'StoreName': '', });
lyr_StoreGS_26.set('fieldImages', {'fid': '', 'StoreName': '', });
lyr_StoreDreamMart_27.set('fieldImages', {'fid': 'TextEdit', 'StoreName': 'TextEdit', 'Shop': 'TextEdit', });
lyr_StoreConvenienceStoreThreeSoon_28.set('fieldImages', {'fid': '', 'StoreName': '', });
lyr_StoreCafeSato_29.set('fieldImages', {'fid': '', 'StoreName': '', });
lyr_StoreBBurger_30.set('fieldImages', {'fid': '', 'StoreName': '', });
lyr_BusStopBlue_2.set('fieldLabels', {'fid': 'hidden field', 'BusStopName': 'no label', 'BusStopNo': 'no label', });
lyr_BusStopRed_4.set('fieldLabels', {'fid': 'hidden field', 'BusStopName': 'no label', 'BusStopNo': 'no label', });
lyr_MachibayashiHelicopter_6.set('fieldLabels', {'fid': 'hidden field', 'Name': 'no label', 'Type': 'no label', 'VehicleLocated': 'no label', 'HelipadCounts': 'no label', });
lyr_MachibayashiCityPostTelecom_7.set('fieldLabels', {'fid': 'hidden field', 'PostOfficeName': 'no label', 'PostOfficeType': 'no label', 'VehicleLocated': 'no label', });
lyr_MachibayashiCityJuniorHighSchools_8.set('fieldLabels', {'fid': 'hidden field', 'SchoolName': 'no label', });
lyr_MachibayashiCityHall_9.set('fieldLabels', {'fid': 'hidden field', 'CityHall': 'no label', 'VehicleLocated': 'no label', });
lyr_MachibayashiCityHospitals_10.set('fieldLabels', {'fid': 'hidden field', 'HospitalName': 'no label', });
lyr_MachibayashiCityElementarySchools_11.set('fieldLabels', {'fid': 'hidden field', 'SchoolName': 'no label', });
lyr_MachibayashiCityBusDepots_12.set('fieldLabels', {'fid': 'hidden field', 'BusDepotName': 'no label', 'VehiclesLocated': 'no label', });
lyr_MachibayashiAreaFireDepartment_13.set('fieldLabels', {'fid': 'hidden field', 'FireStationName': 'no label', });
lyr_KyobaraPrefHighSchools_14.set('fieldLabels', {'fid': 'hidden field', 'SchoolName': 'no label', });
lyr_KyobaraPolice_15.set('fieldLabels', {'fid': 'hidden field', 'PoliceStationName': 'no label', 'PoliceStationType': 'no label', 'PCLocated': 'no label', });
lyr_KyobaraJinjacho_16.set('fieldLabels', {'fid': 'hidden field', 'JinjaName': 'no label', });
lyr_TourSpots_17.set('fieldLabels', {'fid': 'hidden field', 'SpotName': 'no label', 'Type': 'no label', 'Explanation': 'no label', });
lyr_StoreUmekoshiHomeCentre_18.set('fieldLabels', {'fid': 'hidden field', 'StoreName': 'no label', });
lyr_StoreTaishoOil_19.set('fieldLabels', {'fid': 'hidden field', 'StoreName': 'no label', });
lyr_StoreSuperMarketHinode_20.set('fieldLabels', {'fid': 'hidden field', 'StoreName': 'no label', });
lyr_StoreSixTen_21.set('fieldLabels', {'fid': 'hidden field', 'StoreName': 'no label', });
lyr_StoreObaraDrugStore_22.set('fieldLabels', {'fid': 'hidden field', 'StoreName': 'no label', });
lyr_StoreNaokaneDenki_23.set('fieldLabels', {'fid': 'hidden field', 'StoreName': 'no label', });
lyr_StoreKanakaneShokudo_24.set('fieldLabels', {'fid': 'hidden field', 'StoreName': 'no label', });
lyr_StoreHotBurger_25.set('fieldLabels', {'fid': 'hidden field', 'StoreName': 'no label', });
lyr_StoreGS_26.set('fieldLabels', {'fid': 'hidden field', 'StoreName': 'no label', });
lyr_StoreDreamMart_27.set('fieldLabels', {'fid': 'hidden field', 'StoreName': 'no label', 'Shop': 'no label', });
lyr_StoreConvenienceStoreThreeSoon_28.set('fieldLabels', {'fid': 'hidden field', 'StoreName': 'no label', });
lyr_StoreCafeSato_29.set('fieldLabels', {'fid': 'hidden field', 'StoreName': 'no label', });
lyr_StoreBBurger_30.set('fieldLabels', {'fid': 'hidden field', 'StoreName': 'no label', });
lyr_StoreBBurger_30.on('precompose', function(evt) {
    evt.context.globalCompositeOperation = 'normal';
});
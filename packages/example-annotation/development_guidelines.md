
# spec-cluster-annot
This document provides guidelines and specifications for spec-cluster-annot

Spec-cluster-annot [better name pending] is an application to annotate clusters of acoustic spectrograms.

## Features
- Displays interactive clusters of spectrograms
- Allows users to open individual spectrograms for inspection (including zooming, and playing audio)
- Supports multiple spectrograms to be inspected simultaneously in order to facilitate comparison
- Supports the definition of reference spectrograms
- Allows cluster annotation, so that users can annotate large numbers of similar spectrograms at a time
- Exports annotation tables to .csv files
- Is lightweight and can run locally or be deployed to a server.
- Simple enough to be hosted on GitHub pages
- Data does not leave the client 
  * The scope of the application excludes the data-processing steps necessary to generate the [inputs](#Inputs)
  * The user generates the input and then loads them on spec-cluster-annot, meaning there's no need for a backend.

## Inputs

The following inputs are used to create the visualizations:

- **coordinates**
  A .csv file where each row represents one point in the visualization. It contains the id of the point, a label, whether the point is a reference, and coordinates for the first, second, and optionally third dimensions.
  This file can also contain any number of extra fields that are not essential to the visualization but are displayed to the user in the table. component of the app

- **image files**
  One .png file for each point. This image will be displayed when the user inspects a point, usually a spectrogram.
  
- **audio files**
  One audio file for each point. This file can be played when the user inspects a point.


## Use case

The use case that motivated this application is the classification of non-song bowhead whale calls into types.
Bowheads produce a great variety of sounds, of which the mating songs are the most well-studied. The sounds they make outside their songs have not yet been studied as extensively. The Wildlife Conservation Society Canada is leading a study to characterize non-song bowhead calls, aiming to better understand the acoustic behaviour of the species, and provide resources for more accurate monitoring. This tool will be used by WCS research scientists to identify clusters of sound clips with similar characteristics and label multiple clips at a time.


### Workflow

#### 1

![view_1](./view_1.png)

When the user first opens spec-cluster-annot, they are presented with a blank screen and need to load their data before the cluster visualization can be generated. 
The user clicks the "Load" button and is presented with a file selection widget. They are expected to select a directory with all the inputs prepared.

The directory is usually organized in the following manner:
- "images" dir: containing  a .png file for each point that will be represented in the cluster.
- "audio" folder: containing a  .wav or .flac file for each point
- "coordinates.csv" file: the file containing the coordinates for each point in the cluster, and any extra fields.
- "config.json" file: the file containing settings spec-cluster-annot app

However, the "audio" dir and "config.json" file are optional.

#### 2

![view 2](./view_2.png)

Once the input dir is selected, the user will be presented with the cluster visualization.
Points are coloured according to their corresponding label (found in the "coordinates.csv"). 
The colour for each label can be defined in the "config.json".
In addition to colour, each point can be represented by one of two shapes, according to the "reference" field in the "coordinates.csv" file.
By default, reference points are represented by pyramids and non-reference points by spheres. Generally there are many more non-reference points. The shapes can also be changed in the "config.json" file.

At the bottom of the screen, a table shows information associated with the points. At first, this information comes from the "coordinates.csv" files. It shows all field in there, except for the actual coordinate field, which are only used to draw the clusters. 
Typically, as the user uses the app, their goal is to change the label field and eventually export the edited version of their table to a new .csv file (by clicking on the "export" button and selecting a place to save their .csv file).


#### 3

![view 3](./view_3.png)

Visualization controls allow users to adjust the scales and hide reference points.


#### 4

![view 4](./view_4.png)

Clicking on a point selects it.
Multiple points can be selected either by holding Ctrl while clicking or by clicking and dragging a selection box.

The table shows rows for the selected points. If nothing is selected, all rows are shown.

An annotation panel appears when points are selected.



#### 5

![view 5](./view_5.png)


The annotation panel has a drop-down  menu for the label. The values are defined in the config.json.
It also has a free text "Comments" field.

Any values entered in the annotation form are applied to all non-reference points in the selection. Reference points remain unaltered.



#### 6

![view 6](./view_6.png)


If the user clicks on a point and starts to drag it, an inspection view (a SpecViz instance) for that point is generated and two slots appear. 
The user can drag the inspection view to either slot. 


#### 7

![view 7](./view_7.png)

Users can generate as many inspection views as desired, and arrange (or rearrange) them within the two slots.




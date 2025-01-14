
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
  * The user generates the input and then load them on spec-cluster-annot, meaning there's no need for a backend.

## Inputs

The following inputs are used to create the visualizations:

- **coordinates**
  A .csv file where each row represents one point in the visualization. It contains the id of the point, a label, whether the point is a reference, and coordinates for the first, second, and optionally third dimensions.
  This file can also contain any number of extra field that are not essential to the visualization but are displayed to the user in the table. component of the app

- **image files**
  One .png file for each point. This image will be displayed when the user inspects a point, usually a spectrogram.
  
- **audio files**
  One audio file for each point. This file can be played when the user inspects a point.


## Interface

![main_view](https://github.com/user-attachments/assets/194873d4-1061-4ee4-aeb8-06c7c380a489)
 

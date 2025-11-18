from PIL import Image
import numpy as np
import glob
import os

def normalize_data(stream):
    img = Image.open(stream).convert("L")
    imgFlat = np.array(img).flatten()
    return imgFlat


# ============================================================

DATAPATH = "../../data"
fileList = glob.glob(os.path.join(DATAPATH, "**.jpg"))


allVectors = []

for filePath in fileList:
    temp = normalize_data(filePath)
    allVectors.append(temp)

mat = np.array(allVectors)
mean = np.array(np.mean(mat,axis=0))

fMat = mat - mean
fMat = np.array(fMat).transpose()

print(fMat)
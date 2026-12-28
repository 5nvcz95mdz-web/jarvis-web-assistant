# Modèle de lecture de l'écriture

`latin-ppocrv5-int8.onnx` et `latin.json` viennent de **PP-OCRv5** (latin, mobile), PaddlePaddle, licence Apache 2.0 :
<https://github.com/PaddlePaddle/PaddleOCR>, fiche de la version ONNX <https://huggingface.co/monkt/paddleocr-onnx>.

**Modification** : les poids sont rangés en entiers de 8 bits par `alleger.py`, puis remis en nombres à virgule au chargement. Le fichier passe de 7,9 à 2,2 Mo. Sur nos 45 phrases d'essai, le taux d'erreur reste le même (1,8 %).

Licence Apache 2.0 : <https://www.apache.org/licenses/LICENSE-2.0>

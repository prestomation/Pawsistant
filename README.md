# Repository Coverage

[Full report](https://htmlpreview.github.io/?https://github.com/prestomation/Pawsistant/blob/python-coverage-comment-action-data/htmlcov/index.html)

| Name                                            |    Stmts |     Miss |   Branch |   BrPart |   Cover |   Missing |
|------------------------------------------------ | -------: | -------: | -------: | -------: | ------: | --------: |
| custom\_components/pawsistant/\_\_init\_\_.py   |      618 |      119 |      212 |       49 |     77% |36-43, 226, 251-\>250, 287, 305, 358-359, 363-\>exit, 369, 376-384, 390-400, 452-504, 540-\>549, 565-\>563, 567, 581, 612-613, 641-642, 652-\>659, 703, 729, 755-756, 764-766, 773, 787-790, 816-819, 850-851, 951, 962, 970, 979, 1051, 1056, 1062, 1064, 1069, 1074, 1082, 1100-1102, 1151, 1178, 1190, 1209-1211, 1233-1234, 1236-1237, 1244, 1250, 1273-1276, 1303-\>1306, 1307, 1309, 1312, 1331-\>1334, 1335, 1338, 1341-\>exit, 1408-1418, 1426, 1439-\>1458 |
| custom\_components/pawsistant/care\_link.py     |      221 |       20 |       74 |        9 |     90% |120-121, 197, 250-254, 266, 268-\>270, 272-273, 390-391, 418, 436-\>430, 450, 458-459, 470, 479, 572-574, 585-\>576 |
| custom\_components/pawsistant/config\_flow.py   |      372 |       50 |      170 |       37 |     82% |108, 126, 165-166, 353-\>355, 357, 360, 386, 396, 402-414, 426, 446, 463, 474, 481, 483, 484-\>491, 487-\>489, 517-518, 534, 549-552, 568, 574-\>596, 581, 637, 673-\>675, 722, 740, 742, 744, 749, 753, 757, 761, 763, 767, 769-\>806, 780, 791-792, 799-\>802, 809 |
| custom\_components/pawsistant/const.py          |       20 |        0 |        0 |        0 |    100% |           |
| custom\_components/pawsistant/coordinator.py    |       47 |        6 |        4 |        0 |     88% |39-40, 81-82, 90-91 |
| custom\_components/pawsistant/diagnostics.py    |       85 |       31 |       18 |        5 |     61% |51-53, 65-70, 106-132, 156-157, 165, 170-\>169 |
| custom\_components/pawsistant/import\_export.py |      453 |       60 |      208 |       38 |     85% |90, 127-\>126, 285-286, 292-293, 299-300, 317-318, 346-347, 356-357, 359, 362-363, 366-367, 440, 445, 457-\>454, 463-464, 494, 507, 509-510, 513, 521, 540-541, 547-552, 556-557, 558-\>564, 560-561, 571-576, 582-587, 595-\>602, 631-632, 651-654, 666-671, 680-681, 687-688, 715-716, 736, 738-739, 763-767, 783-\>785 |
| custom\_components/pawsistant/sensor.py         |      230 |        6 |       62 |        3 |     97% |109-110, 117-118, 186, 332, 510-\>512 |
| custom\_components/pawsistant/store.py          |      461 |       68 |      204 |       30 |     83% |175, 192-233, 249-\>261, 269, 310, 311-\>307, 375, 396, 466-\>465, 484, 506-509, 583, 610-\>609, 627, 692, 723-\>720, 728, 761, 772, 808-811, 813-816, 819, 833, 838-\>824, 851-\>854, 880-883, 888, 998-1001, 1005-1007, 1009-1011, 1022-\>1024, 1038-1043, 1070-1071 |
| custom\_components/pawsistant/supplies.py       |      148 |        0 |       62 |        0 |    100% |           |
| custom\_components/pawsistant/supply\_link.py   |      112 |       19 |       48 |       10 |     79% |37, 42-44, 67, 82-\>89, 107, 131, 133, 136, 158, 161, 187, 226-233 |
| **TOTAL**                                       | **2767** |  **379** | **1062** |  **181** | **84%** |           |


## Setup coverage badge

Below are examples of the badges you can use in your main branch `README` file.

### Direct image

[![Coverage badge](https://raw.githubusercontent.com/prestomation/Pawsistant/python-coverage-comment-action-data/badge.svg)](https://htmlpreview.github.io/?https://github.com/prestomation/Pawsistant/blob/python-coverage-comment-action-data/htmlcov/index.html)

This is the one to use if your repository is private or if you don't want to customize anything.

### [Shields.io](https://shields.io) Json Endpoint

[![Coverage badge](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/prestomation/Pawsistant/python-coverage-comment-action-data/endpoint.json)](https://htmlpreview.github.io/?https://github.com/prestomation/Pawsistant/blob/python-coverage-comment-action-data/htmlcov/index.html)

Using this one will allow you to [customize](https://shields.io/endpoint) the look of your badge.
It won't work with private repositories. It won't be refreshed more than once per five minutes.

### [Shields.io](https://shields.io) Dynamic Badge

[![Coverage badge](https://img.shields.io/badge/dynamic/json?color=brightgreen&label=coverage&query=%24.message&url=https%3A%2F%2Fraw.githubusercontent.com%2Fprestomation%2FPawsistant%2Fpython-coverage-comment-action-data%2Fendpoint.json)](https://htmlpreview.github.io/?https://github.com/prestomation/Pawsistant/blob/python-coverage-comment-action-data/htmlcov/index.html)

This one will always be the same color. It won't work for private repos. I'm not even sure why we included it.

## What is that?

This branch is part of the
[python-coverage-comment-action](https://github.com/marketplace/actions/python-coverage-comment)
GitHub Action. All the files in this branch are automatically generated and may be
overwritten at any moment.
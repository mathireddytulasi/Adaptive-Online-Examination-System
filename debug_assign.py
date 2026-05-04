import urllib.request
import urllib.error
import json

url = 'http://localhost:8080/api/admin/exams/1/assign'
data = json.dumps({'studentIds': [3]}).encode('utf-8')
req = urllib.request.Request(
    url,
    data=data,
    headers={
        'Content-Type': 'application/json',
        'Authorization': 'Basic YWRtaW46YWRtaW4xMjM='
    },
)
try:
    res = urllib.request.urlopen(req)
    print(res.read().decode('utf-8'))
except urllib.error.HTTPError as e:
    print('HTTP', e.code)
    print(e.read().decode('utf-8'))
except Exception as e:
    print('ERROR', e)

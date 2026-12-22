import sys
print("Enter a line of text to check if it is a palindrome:")
line = sys.stdin.readline().rstrip('\n').rstrip('\r').lower()
# Write your solution here
reverse = ""
for ch in line:
    reverse = ch + reverse

if line == reverse:
    print("YES")
else:
    print("NO")
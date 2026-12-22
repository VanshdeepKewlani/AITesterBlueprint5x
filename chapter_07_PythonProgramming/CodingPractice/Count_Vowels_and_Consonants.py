import sys
print("Enter a line of text to count vowels and consonants:")
line = sys.stdin.readline().rstrip('\n').rstrip('\r').lower()
# Write your solution here
vowels = 0
consonants = 0

for ch in line:
    if ch.isalpha():
        if ch in 'aeiou':
            vowels += 1
        else:
            consonants += 1

print("Vowels: " + str(vowels))
print("Consonants: " + str(consonants))
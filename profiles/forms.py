from django import forms
from django.contrib.auth.models import User

class UserUpdateForm(forms.ModelForm):
    """
    Form for a user to update their profile details.
    """
    class Meta:
        model = User
        fields = ['username', 'first_name', 'last_name']
